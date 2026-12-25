"""Batched VoxCPM2 on CPU. Speaking one line at a time re-reads all model weights for every
0.16 s of sound, so most of the time goes to memory traffic. Here all lines and takes share each pass."""
import math
import torch
import torch.nn.functional as F
from voxcpm.modules.minicpm4.model import apply_rotary_pos_emb as rope

class LM:
    """Decode step for a batch whose rows have different lengths."""
    def __init__(self, lm, rows, room):
        self.lm, self.pos = lm, torch.tensor([r[0][0].size(2) for r in rows]); L = int(self.pos.max()) + room; k0 = rows[0][0][0]
        self.K, self.V = ([torch.zeros(len(rows), k0.size(1), L, k0.size(3), dtype=k0.dtype) for _ in lm.layers] for _ in 'KV')
        for b, r in enumerate(rows):
            for i, (k, v) in enumerate(r): self.K[i][b, :, :k.size(2)] = k[0]; self.V[i][b, :, :v.size(2)] = v[0]
    def keep(self, ix): self.pos = self.pos[ix]; self.K = [k[ix] for k in self.K]; self.V = [v[ix] for v in self.V]
    def step(self, h):
        p, B, n = self.pos, h.size(0), int(self.pos.max()) + 1; row = torch.arange(B); mask = (torch.arange(n)[None] <= p[:, None])[:, None, None]
        pe = [e[:, None, None] for e in self.lm.rope_emb(p)] if self.lm.rope_emb is not None else None
        for i, l in enumerate(self.lm.layers):
            a, s = l.self_attn, (l.scale_depth / math.sqrt(l.num_hidden_layers) if l.use_mup else 1.); x = l.input_layernorm(h)
            q = a.q_proj(x).view(B, 1, a.num_heads, a.head_dim).transpose(1, 2); k, v = (f(x).view(B, 1, a.num_key_value_heads, a.head_dim).transpose(1, 2) for f in (a.k_proj, a.v_proj))
            if pe: q, k = rope(q, k, *pe)
            self.K[i][row, :, p] = k[:, :, 0]; self.V[i][row, :, p] = v[:, :, 0]
            o = F.scaled_dot_product_attention(q.contiguous(), self.K[i][:, :, :n], self.V[i][:, :, :n], attn_mask=mask, enable_gqa=True)
            h = h + a.o_proj(o.transpose(1, 2).reshape(B, -1)) * s; h = h + l.mlp(l.post_attention_layernorm(h)) * s
        self.pos = p + 1; return self.lm.norm(h)

@torch.inference_mode()
def speak(M, rows, seed=11, steps=10, cfg=2.0, ratio=6.0, log=None):
    """rows = [(text, reference)], reference = M._encode_wav(path) -> list of 1-D waveforms (None if a line never stopped)."""
    dt = M._dtype(); torch.manual_seed(seed); pre, cap, key = {}, [], lambda r: (r[0], id(r[1]))
    for t, ref_feat in {key(r): r for r in rows}.values():  # prefill once per distinct text and voice
        tok = M.text_tokenizer(t); n = len(tok) + 1; rt, rf, tm, am = M._make_ref_prefix(ref_feat, torch.device('cpu'))
        ids = torch.cat([rt, torch.tensor(tok + [M.audio_start_token])])[None].long(); feat = torch.cat([rf, torch.zeros(n, *rf.shape[1:])])[None].to(dt)
        tm = torch.cat([tm, torch.ones(n, dtype=tm.dtype)])[None, :, None]; am = torch.cat([am, torch.zeros(n, dtype=am.dtype)])[None, :, None]
        fe = M.enc_to_lm_proj(M.feat_encoder(feat)); sc = M.config.lm_config.scale_emb if M.config.lm_config.use_mup else 1.
        h, kv = M.base_lm(inputs_embeds=tm * M.base_lm.embed_tokens(ids) * sc + am * fe, is_causal=True); h = M.fsq_layer(h) * am + h * tm
        r, rkv = M.residual_lm(inputs_embeds=M.fusion_concat_proj(torch.cat((h, am * fe), -1)), is_causal=True)
        pre[key((t, ref_feat))] = (kv, rkv, h[:, -1], r[:, -1], feat[:, -1], int(len(tok) * ratio + 10))
    P = [pre[key(r)] for r in rows]; room = max(p[5] for p in P) + 2; base, res = LM(M.base_lm, [p[0] for p in P], room), LM(M.residual_lm, [p[1] for p in P], room)
    h, r, cond = (torch.cat([p[i] for p in P]) for i in (2, 3, 4)); cap = torch.tensor([p[5] for p in P]); live = torch.arange(len(P)); out, ok = [[] for _ in P], [False] * len(P)
    for i in range(int(cap.max())):
        z = M.feat_decoder(mu=torch.cat((M.lm_to_dit_proj(h), M.res_to_dit_proj(r)), -1), patch_size=M.patch_size, cond=cond.transpose(1, 2).contiguous(), n_timesteps=steps, cfg_value=cfg).transpose(1, 2)
        for b, j in enumerate(live.tolist()): out[j].append(z[b])
        stop = M.stop_head(M.stop_actn(M.stop_proj(h))).argmax(-1).bool() & (i > 2); go = ~stop & (i + 1 < cap[live])
        for j in live[stop].tolist(): ok[j] = True
        if not go.any(): break
        if not go.all(): ix = go.nonzero()[:, 0]; live = live[ix]; z = z[ix]; base.keep(ix); res.keep(ix)
        cond = z; e = M.enc_to_lm_proj(M.feat_encoder(z[:, None]))[:, 0]
        h = M.fsq_layer(base.step(e)); r = res.step(M.fusion_concat_proj(torch.cat((h, e), -1)))
        if log and i % 10 == 9: log(f'{i + 1} langkah, {len(live)} baris tersisa')
    dec = lambda f: M.audio_vae.decode(torch.cat(f).T[None].float()).reshape(-1).numpy()
    return [dec(f) if o else None for f, o in zip(out, ok)]

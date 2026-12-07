# Brainstorm: lam chieu ULTI cua hero chibi "song dong" hon (van muot, khong lag)

Ngay: 2026-12-07 · Pham vi: `ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/` (pixel-fx-layer, BattleVfxCanvas, hero-identity/*)

## 0. Hien trang (de y tuong bam sat code)

- Ulti = danh sach `UltiPhase` (`u(start, fx, {at, fit, shake})`), `start` 0..0.5 la combo, 0.5..1 la beat finisher.
- Hieu ung pixel chay trong **worker + OffscreenCanvas** (`pixel-fx-client.ts`), 1 frame in-flight, tu bo frame khi worker ban -> day la "ngan sach" an toan nhat cua mu.
- Tran: `MAX_LIVE = 14` effect song cung luc; `still` (reduced-motion) giu 1 frame.
- Da co san: screen shake (`phase.shake`), flash (`drawFlash`), `impactFrame`, hit-stop (`frozen`), callout ten chieu.
- **Vua sua**: effect weather (`cherryBlossoms`, `storm`, `blizzard`, `fog`, `godRays`, `aurora`, `shootingStars`, `fallingLeaves`) gio **canh giua arena, bam day arena, tile theo kich thuoc arena** nen phu kin man hinh (truoc day 320x180 art px dat o trung diem hero-boss -> lech/thieu ~1/4).

## 1. Nguyen tac "khong lag" (ap cho moi y tuong ben duoi)

| Quy tac | Vi sao |
|---|---|
| Moi ulti toi da ~6-8 effect song cung luc (tran 14 la tran cung) | Weather full-screen gio co the tile 2-6 o; moi o la 1 shader 320x180 |
| Chi **1 layer weather full-screen** / ulti (hoac 2 neu 1 la tinh) | Weather dat nhat; nhieu layer cong don |
| Uu tien thu **re**: camera, mau, thoi gian, nhip | Khong ton pixel nao ma "cam giac" tang rat nhieu |
| Moi thu qua `fit`/`stopAt`, khong de loop vo han | Khong ro ri effect sang man sau |
| Do thuc: do `frame ms` trong worker, ngan sach 8ms/frame (mobile 12ms) | Nen co tu-ha-cap (xem muc 5) |

## 2. Y tuong theo nhom (xep theo gia tri / chi phi)

### A. "Re ma dep" - gan nhu 0 chi phi render

1. **Hit-stop theo cap bac**: dung 2-3 frame o don trung dich, dai hon (6-8 frame) o don chot. Da co co che `frozen`, chi can dat gia tri trong `UltiPhase` (`stop?: number`).
2. **Camera zoom-punch**: scale canvas arena 1.00 -> 1.06 trong 80ms roi ve 1.00 (CSS transform, GPU). Cam giac "nang" gap doi shake.
3. **Anticipation (don nen)**: truoc payload 0.15s, ha mau toan man (vignette toi + desaturate) roi **bung sang** khi chem -> tuong phan tao uy luc. 1 overlay CSS `opacity`, khong ton pixel.
4. **Slow-mo don chot**: dt * 0.35 trong 0.25s truoc va sau cu chem (chi can nhan `dt` trong `frame()`).
5. **Letterbox dien anh**: 2 thanh den tren/duoi truot vao luc ulti bat dau, truot ra khi xong. CSS thuan.
6. **Speed-lines hoi tu (anime)**: sprite lap lai 1 texture ke soc, scroll nhanh huong ve boss luc charge. 1 `background-position` animation.
7. **Chu cai ten chieu "dap" vao man** (scale 1.4 -> 1.0 + rung nhe) thay vi fade; kem 1 tieng "thud". Da co callout, chi doi easing.

### B. Mau & anh sang (re, ra hieu ung "wow" nhat)

8. **Doi mau nen theo nguyen to** trong luc ulti: lua -> nen do cam, bang -> xanh lanh, am -> tim. `drawFlash` da co `flashColor`, mo rong thanh "tint sustained" 0.6s.
9. **Impact frame trang-den dao mau** 1-2 frame o diem chot (kieu manga). Da co `impactFrame`; them bien the **invert + threshold** bang `globalCompositeOperation = 'difference'`.
10. **Rim light len sprite hero** luc ulti (vien sang mau hero 1px) -> hero "phat sang" khi tich nang.
11. **Bong do boss keo dai** ve phia hero khi chem -> cam giac chieu sau.

### C. Lop hieu ung moi (ton pixel -> can ngan sach)

12. **Cut-in chan dung hero** (nua nguoi truot ngang man, 0.5s) truoc cu chot. Mot sprite tinh + 2 thanh mau; **khong can shader**. Day la thu "ulti game gacha" luon co.
13. **Anh du (afterimage/ghost trail) khi hero dash**: ve lai sprite hero 3-4 lan voi alpha giam dan tai vi tri cu (mang vong 4 phan tu, khong sinh effect moi).
14. **Vet chem ton luu (slash scar)**: sau khi chem, de lai vet sang mo dan tren boss 0.4s (1 canvas nho, chi lam mo alpha).
15. **Mua manh vun / mang ruc (debris)** theo chat lieu cua boss khi trung don chot: dung pool hat co dinh (<= 40 hat, 1 mang typed array) thay vi tao effect moi.
16. **Rung theo tan so rieng cho tung nguyen to**: lua = jitter ngau nhien, bang = rung nhanh bien do nho, sam = 1 cu "giat" manh roi tat.
17. **Song xung kich (shockwave ring) bang gradient**: 1 vong tron mo rong, ve 1 lan bang `arc` (khong shader). Rat re.

### D. Weather full-screen (da sua ve phu kin) - cach dung "co ke hoach"

18. **Weather 2 pha**: pha 1 (combo) mua/hoa rat thua (n nho), pha 2 (chot) tang toc + doi mau. Dung `opts` cua pixelfx (vd `seed`, `palette`) chu khong spawn them effect.
19. **Gio doi chieu theo huong chem**: hoa anh dao bay theo huong hero->boss (`flip`) -> cam giac chieu co luc day.
20. **Hoa roi cham dat thanh thao luu lai**: sau ulti, de sakura nam lai tren san 1.5s roi tan (co san trong `cherry-blossoms.js` - chi can giu `fit` dai hon cho bien the "tan du").

### E. Am thanh (khong lag, tang "song dong" manh nhat theo ty le chi phi)

21. **Tang am theo cap**: charge (rising pitch) -> impact (low boom + noise burst) -> tail (reverb ngan). Da co `audio.ts`; them 3 sample/ulti.
22. **Duck nhac nen** -10dB trong luc ulti roi tra lai muot.
23. **Giong "shout" ten chieu** (1 sample ngan 0.4s cho moi truong phai) hoac tieng thi tham nhin.

### F. Y tuong lon (de sau, can lam co kiem soat)

24. **Ulti "combo ghep"** neu dung 2 hero cung truong phai trong lobby: hieu ung hop nhat (mau pha). Chi doi du lieu `UltiPhase`.
25. **Pha chet cua boss khac nhau theo nguyen to** (tan thanh hoa, vo bang, hoa tro) - dung lai effect `death` da co nhung theo `school`.
26. **Che do "Cinematic" bat/tat trong settings** (xem muc 5) cho may yeu.

## 3. Goi y 3 "goi" lam truoc (theo thu tu)

| Goi | Gom | Chi phi | Rui ro lag |
|---|---|---|---|
| **Goi 1 - Nhip & Camera** | #1, #2, #3, #4, #5, #7 | Thap (CSS + dt) | Rat thap |
| **Goi 2 - Mau & Anh sang** | #8, #9, #10, #17 | Thap-vua | Thap |
| **Goi 3 - Dien anh** | #12 (cut-in), #13 (afterimage), #14 (scar), #21-#23 (am thanh) | Vua | Thap-vua |

Khuyen nghi: **lam Goi 1 truoc** (anh se thay "nang tay" ngay), do frame time, roi moi them Goi 2/3.

## 4. Cau truc du lieu de mo rong ma khong dau do

Them cac truong **tuy chon** vao `UltiPhase` (khong pha 100 hero hien co):

```ts
interface UltiPhase extends FxCue {
  start: number;
  shake?: number;
  stop?: number;     // hit-stop (frame) khi phase nay cham
  zoom?: number;     // camera punch, vd 0.06
  tint?: string;     // doi mau nen ngan han
  slowmo?: number;   // he so dt (0.35) trong fit giay
}
```

Hero nao khong khai bao -> hanh vi cu y nguyen. Co the co **preset theo truong phai** (`SCHOOLS[school].ultiFeel`) de 100 hero tu huong ma khong phai sua tung nguoi.

## 5. Tu bao ve hieu nang (de "khong giat" la bao dam, khong phai hy vong)

1. **Do frame time** trong worker (EMA 30 frame). Neu > 14ms lien tuc: tat layer weather thu 2, giam `n` hat, bo tile phia tren cung.
2. **Giam do phan giai weather** o may yeu: tang `scale` cho canvas weather (2 -> 3 art px) - mat dep nhe, giam 55% pixel.
3. **`prefers-reduced-motion`** da co `still`; giu nguyen.
4. **Tile weather**: hien toi da 3x2 o. Neu thay lag tren man hinh rong, ha ve 2x2 hoac render weather 1 lan roi cache thanh texture lap.
5. Test tren: dien thoai tam trung (Android), laptop Intel UHD, man 1080p/1440p; **do trong cung 1 kich ban ulti 10 lan**.

## 6. Cau hoi mo (cho anh chon)

- Anh muon **dien anh/nang tay (Goi 1+3)** hay **hoa le/anh sang (Goi 2)** truoc?
- Co can **nut tat hieu ung nang** cho hoc sinh may yeu khong (#26)?
- Am thanh: co san nguon sample/giong chua, hay em dung tong hop (WebAudio) cho nhe?

## 7. Trang thai trien khai (2026-12-07)

Da lam Goi 1 + Goi 2 trong `VocabularyScene.tsx` / `.module.css`, chi dung opacity/transform (GPU), khong them shader hay effect pixel:
- Co san tu truoc (khong lam lai): letterbox, cut-in, tieu de dap man, hit-stop don chot, vien trang luc dung hinh.
- Moi: vignette toi dan luc tich nang/combo (#3), hit-stop 2 bac 28ms/70ms (#1), push-in 2% xuyen combo + punch 3.5% o don chot (#2), flash trang-den-mau nguyen to (#9), vong song xung kich (#17), tint mau nguyen to keo dai 1s (#8), rim light mau hero luc tich nang va combo (#10).
- Chua lam: slow-mo (#4, de lech nhip voi timeline/am thanh), speed-lines (#6).
- `prefers-reduced-motion` / slowMotion: tat toan bo overlay moi.

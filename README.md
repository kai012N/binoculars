# Observatory — 望遠鏡觀測站

透過一副雙筒望遠鏡看世界:雙圓視窗構圖、視差景深、點擊目標變倍拉近。
「最酷的專案」的第二件作品。

## 🎯 構想

1. 以望遠鏡的兩個圓圈做整個畫面的佈局,圈在正中央
2. 透過圓圈望出去,看到漂浮在暮色天空中的內容
3. 移動滑鼠,畫面隨視線平移——多層視差做出 3D 景深
4. 點擊目標後拉近,如同調整望遠鏡的放大倍率(倍率表同步轉動)

## 🌐 上線網址

https://kai012n.github.io/binoculars/

## 🛠 技術

- 純 HTML / CSS / JavaScript,零相依套件
- **雙圓視窗**:CSS `mask-image` 兩個 radial-gradient 聯集,挖出望遠鏡形狀
- **景深**:四個圖層(遠雲/中景/卡片/前景雲絮)依 `data-depth` 不同速率跟隨滑鼠,
  rAF + lerp 平滑,外加雙頻正弦的「手持微晃」
- **變倍**:以點擊目標為 `transform-origin` 將整個世界 `scale()` 放大,
  倍率 HUD 以緩動曲線從 ×8.0 轉到目標倍率
- **過場**:開場由模糊轉清晰,像正在對焦
- `prefers-reduced-motion` 時停用晃動與漂移動畫

## 🚀 本機預覽

```bash
python3 -m http.server 8000
# 開 http://localhost:8000
```

## 📖 過程記錄

- [開發日誌 DEVLOG](docs/DEVLOG.md)
- [決策記錄 DECISIONS](docs/DECISIONS.md)

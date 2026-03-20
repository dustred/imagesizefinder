# ImageSizeFinder.com

[**ImageSizeFinder.com**](https://imagesizefinder.com) is a free, high-performance web tool designed for bulk image dimension analysis, EXIF metadata extraction, and more. Built with privacy in mind, all image processing happens 100% locally in your browser.

## ✨ Features

- **🚀 Bulk Processing**: Quickly analyze dimensions, file size, and metadata for multiple images at once.
- **🔍 Comprehensive Analysis**:
  - **Dimensions & Size**: Pixel width, height, megapixels, and aspect ratio.
  - **EXIF Metadata**: Camera make/model, lens, exposure, aperture, ISO, and more.
  - **GPS & Location**: View GPS coordinates and camera location where available.
  - **Color Palette**: Extract dominant colors and average color.
  - **Print & DPI**: Calculate print sizes and check DPI settings.
- **🛡️ Privacy First**: Your images never leave your computer. Everything is processed using client-side JavaScript.
- **📁 Universal Support**: Compatible with JPEG, PNG, WebP, SVG, TIFF, HEIC, AVIF, GIF, BMP, and most camera RAW formats.
- **📊 Export Options**: Save your results as CSV or JSON for reporting or further analysis.
- **🤖 AI Image Detector**: Integrated metadata-based AI generation marker detection (Google, Midjourney, DALL-E, etc.).

## 🛠️ Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) (App Router)
- **Internationalization**: [next-intl](https://next-intl-docs.vercel.app/) (Support for 20+ languages)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Components**: [Radix UI](https://www.radix-ui.com/), [Lucide](https://lucide.dev/), [Framer Motion](https://www.framer.com/motion/)
- **Image Processing**: [ExifReader](https://github.com/mattiasw/ExifReader)

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18.x or later)
- [pnpm](https://pnpm.io/) (recommended)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/imagesizefinder.git
   cd imagesizefinder
   ```

2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Run the development server:
   ```bash
   pnpm dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
pnpm build
pnpm start
```

## 📜 License

Distributed under the MIT License. See `LICENSE` for more information.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

Built for developers, designers, and SEO professionals who need fast, accurate, and private image analysis.

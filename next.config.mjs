import createNextIntlPlugin from 'next-intl/plugin';
import createMDX from '@next/mdx';

const withNextIntl = createNextIntlPlugin();

/** @type {import('next').NextConfig} */
const nextConfig = {};

const withMDX = createMDX({
    // 在这里添加 markdown 插件，根据需要
});

// 合并 next-intl 和 MDX 配置
export default withNextIntl(withMDX(nextConfig));

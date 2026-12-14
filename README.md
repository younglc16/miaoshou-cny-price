# 妙手人民币售价

Chrome 扩展，在妙手 ERP 的 TikTok 热销榜商品原价下显示人民币参考价，支持页面上的 16 个国家站点。

## 安装

下载并解压仓库，在 Chrome 打开 `chrome://extensions/`，开启开发者模式，点击“加载已解压的扩展程序”，选择包含 manifest.json 的文件夹。安装后刷新妙手页面。

## 汇率与隐私

汇率由 [ExchangeRate-API](https://www.exchangerate-api.com/) 提供，扩展会自动获取并缓存汇率。网络不可用时可使用不超过七天的缓存，并显示缓存提示。换算结果仅供参考，妙手显示的 K、M 等缩写可能存在舍入误差。请求汇率时不发送商品信息。扩展仅在妙手 TikTok 热销页面运行。

本项目与妙手 ERP 及 TikTok 无官方关联。

## 许可证

MIT License

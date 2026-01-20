
# 如何将此相机 App 打包为安卓 APK (零代码基础教程)

由于这是一个基于网页技术的 App，我们需要通过 **Capacitor** 将其转换为安卓原生应用。请按照以下步骤操作：

### 1. 环境准备 (只需安装一次)
1. **安装 Node.js**: 前往 [nodejs.org](https://nodejs.org/) 下载并安装 "LTS" 版本。
2. **安装 Android Studio**: 前往 [developer.android.com](https://developer.android.com/studio) 下载并安装。安装时一路点击 "Next"，确保勾选了 "Android SDK"。

### 2. 创建并配置项目
打开你的电脑终端 (Windows 搜索 `cmd` 或 `PowerShell`；Mac 搜索 `终端`)，输入以下命令：

```bash
# 1. 创建一个文件夹并进入
mkdir my-camera-app
cd my-camera-app

# 2. 初始化一个基础项目 (直接回车确认默认设置)
npm init -y

# 3. 安装必要的打包工具
npm install @capacitor/core @capacitor/cli @capacitor/android
```

### 4. 将生成的代码放入项目
1. 在 `my-camera-app` 文件夹中新建一个名为 `www` 的文件夹。
2. 将本网页生成的所有代码文件 (App.tsx, index.html 等，如果你是在本地开发环境，需要先运行 `npm run build` 生成静态文件) 放入 `www` 文件夹中。
   - *注：如果你是在在线编辑器中，直接下载生成的 index.html 及其依赖项即可。*

### 5. 初始化安卓平台
在终端输入：
```bash
# 初始化 Capacitor
npx cap init "UltraCam" "com.example.ultracam" --web-dir www

# 添加安卓支持
npx cap add android
```

### 6. 生成 APK
1. 在终端输入最后一条命令来打开 Android Studio：
   ```bash
   npx cap open android
   ```
2. **在 Android Studio 中**:
   - 等待底部的进度条 (Indexing/Gradle sync) 完成。
   - 点击顶部菜单栏：**Build** -> **Build Bundle(s) / APK(s)** -> **Build APK(s)**。
   - 等待几分钟，右下角会弹出 "APK(s) generated successfully"。点击其中的 **locate** 链接。
   - 你会看到一个 `app-debug.apk` 文件。

### 7. 安装到手机
将这个 `app-debug.apk` 通过微信、QQ 或数据线发送到你的安卓手机，点击安装即可。

---
**提示**: 由于相机涉及硬件权限，安装后请务必在手机设置中手动授予该 App "相机" 和 "麦克风" 权限。


import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Resolution, CameraFacingMode, PRESET_RESOLUTIONS, CameraState } from './types';
import { analyzeScene } from './services/geminiService';

const App: React.FC = () => {
  // State
  const [state, setState] = useState<CameraState>({
    isRecording: false,
    activeResolution: PRESET_RESOLUTIONS[2], // Default 1080p
    facingMode: 'environment',
    isStreamReady: false,
    capturedPhotos: [],
    aiAnalysis: null,
    isAnalyzing: false,
  });

  const [showSettings, setShowSettings] = useState(false);
  const [customRes, setCustomRes] = useState({ width: 1920, height: 1080 });
  const [showGallery, setShowGallery] = useState(false);

  // Refs
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  // Initialize Camera
  const startCamera = useCallback(async () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }

    try {
      const constraints: MediaStreamConstraints = {
        video: {
          width: { ideal: state.activeResolution.width },
          height: { ideal: state.activeResolution.height },
          facingMode: state.facingMode,
        },
        audio: true
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setState(prev => ({ ...prev, isStreamReady: true }));
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("无法访问相机。请确保已授予权限并在 HTTPS 环境下运行。");
    }
  }, [state.activeResolution, state.facingMode]);

  useEffect(() => {
    startCamera();
    return () => {
      streamRef.current?.getTracks().forEach(track => track.stop());
    };
  }, [startCamera]);

  // Capture Photo
  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const video = videoRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
      setState(prev => ({
        ...prev,
        capturedPhotos: [dataUrl, ...prev.capturedPhotos].slice(0, 10)
      }));
    }
  };

  // AI Analysis
  const runAIAnalysis = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    setState(prev => ({ ...prev, isAnalyzing: true, aiAnalysis: "正在分析场景..." }));
    
    const canvas = canvasRef.current;
    const video = videoRef.current;
    canvas.width = 640; // Low res for fast analysis
    canvas.height = (video.videoHeight / video.videoWidth) * 640;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const base64 = canvas.toDataURL('image/jpeg');
      const analysis = await analyzeScene(base64);
      setState(prev => ({ ...prev, aiAnalysis: analysis, isAnalyzing: false }));
    }
  };

  // Video Recording
  const toggleRecording = () => {
    if (state.isRecording) {
      mediaRecorderRef.current?.stop();
      setState(prev => ({ ...prev, isRecording: false }));
    } else {
      if (!streamRef.current) return;
      chunksRef.current = [];
      const recorder = new MediaRecorder(streamRef.current);
      recorder.ondataavailable = (e) => chunksRef.current.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'video/mp4' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `video_${Date.now()}.mp4`;
        a.click();
      };
      recorder.start();
      mediaRecorderRef.current = recorder;
      setState(prev => ({ ...prev, isRecording: true }));
    }
  };

  // Manual Backup Export
  const exportBackup = () => {
    const backupData = {
      project: "Gemini UltraCam Pro",
      timestamp: new Date().toLocaleString(),
      note: "如果 GitHub 自动同步失败，请在 GitHub 新建 Repository，并将 AI Studio 中的代码文件手动复制过去。"
    };
    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `github_sync_fallback.json`;
    a.click();
    alert("手动备份指引已下载。您也可以在 Chrome 的 '设置 > 隐私和安全' 中允许弹出窗口，以修复 GitHub 登录问题。");
  };

  return (
    <div className="relative h-screen w-screen bg-black flex flex-col overflow-hidden">
      {/* Viewport */}
      <div className="relative flex-grow flex items-center justify-center">
        <video 
          ref={videoRef}
          autoPlay 
          playsInline 
          muted 
          className="w-full h-full object-cover"
        />
        
        {/* Hidden Canvas for capture */}
        <canvas ref={canvasRef} className="hidden" />

        {/* AI Analysis Overlay */}
        {state.aiAnalysis && (
          <div className="absolute top-20 left-4 right-4 bg-black/60 backdrop-blur-md p-4 rounded-xl border border-white/20 text-sm animate-fade-in z-20">
            <div className="flex justify-between items-start mb-2">
              <span className="font-bold text-blue-400"><i className="fas fa-robot mr-2"></i>Gemini 智能建议</span>
              <button onClick={() => setState(prev => ({ ...prev, aiAnalysis: null }))} className="text-white/50">
                <i className="fas fa-times"></i>
              </button>
            </div>
            <p className="leading-relaxed">{state.aiAnalysis}</p>
          </div>
        )}

        {/* Resolution Indicator */}
        <div className="absolute top-6 left-1/2 -translate-x-1/2 bg-black/40 backdrop-blur-md px-3 py-1 rounded-full text-xs font-mono border border-white/20 z-10">
          {state.activeResolution.label} • {state.facingMode === 'environment' ? '后置' : '前置'}
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="bg-black p-6 safe-bottom">
        <div className="flex items-center justify-between mb-8">
          {/* Gallery Thumb */}
          <button 
            onClick={() => setShowGallery(true)}
            className="w-12 h-12 rounded-full overflow-hidden border-2 border-white/20 bg-gray-800 flex items-center justify-center"
          >
            {state.capturedPhotos.length > 0 ? (
              <img src={state.capturedPhotos[0]} className="w-full h-full object-cover" alt="prev" />
            ) : (
              <i className="fas fa-images text-white/40"></i>
            )}
          </button>

          {/* AI Assist Button */}
          <button 
            onClick={runAIAnalysis}
            disabled={state.isAnalyzing}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${state.isAnalyzing ? 'bg-blue-600 animate-pulse' : 'bg-white/10'}`}
          >
            <i className={`fas fa-magic text-xl ${state.isAnalyzing ? 'text-white' : 'text-blue-400'}`}></i>
          </button>

          {/* Switch Camera */}
          <button 
            onClick={() => setState(prev => ({ ...prev, facingMode: prev.facingMode === 'user' ? 'environment' : 'user' }))}
            className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center"
          >
            <i className="fas fa-sync-alt text-xl"></i>
          </button>

          {/* Settings */}
          <button 
            onClick={() => setShowSettings(true)}
            className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center"
          >
            <i className="fas fa-cog text-xl"></i>
          </button>
        </div>

        {/* Main Actions */}
        <div className="flex items-center justify-around">
           <button 
            onClick={toggleRecording}
            className={`w-16 h-16 rounded-full border-4 border-white flex items-center justify-center transition-all ${state.isRecording ? 'bg-red-500 scale-110' : 'bg-transparent'}`}
          >
            <div className={state.isRecording ? "w-6 h-6 bg-white rounded-sm" : "w-10 h-10 bg-red-500 rounded-full"}></div>
          </button>

          <button 
            onClick={capturePhoto}
            className="w-24 h-24 rounded-full border-[6px] border-white p-1 transition-transform active:scale-90"
          >
            <div className="w-full h-full bg-white rounded-full"></div>
          </button>

          <div className="w-16"></div> {/* Spacer for symmetry */}
        </div>
      </div>

      {/* Settings Modal */}
      {showSettings && (
        <div className="absolute inset-0 z-50 bg-black/90 backdrop-blur-xl p-8 overflow-y-auto">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold">相机设置</h2>
            <button onClick={() => setShowSettings(false)} className="text-3xl">&times;</button>
          </div>

          <section className="mb-8">
            <h3 className="text-white/50 uppercase text-xs font-bold mb-4 tracking-widest">预设分辨率</h3>
            <div className="grid grid-cols-1 gap-3">
              {PRESET_RESOLUTIONS.map(res => (
                <button
                  key={res.label}
                  onClick={() => {
                    setState(prev => ({ ...prev, activeResolution: res }));
                    setShowSettings(false);
                  }}
                  className={`flex justify-between items-center p-4 rounded-xl border ${state.activeResolution.label === res.label ? 'border-blue-500 bg-blue-500/10' : 'border-white/10 bg-white/5'}`}
                >
                  <span className="font-semibold">{res.label}</span>
                  <span className="text-white/40 text-sm font-mono">{res.width}x{res.height}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="mb-12">
            <h3 className="text-white/50 uppercase text-xs font-bold mb-4 tracking-widest">自定义分辨率</h3>
            <div className="flex gap-4 items-end mb-4">
              <div className="flex-1">
                <label className="text-[10px] text-white/40 block mb-1">宽度 (px)</label>
                <input 
                  type="number" 
                  value={customRes.width} 
                  onChange={(e) => setCustomRes(prev => ({ ...prev, width: parseInt(e.target.value) || 0 }))}
                  className="w-full bg-white/10 border border-white/10 rounded-lg p-3 outline-none focus:border-blue-500"
                />
              </div>
              <div className="text-white/20 pb-3">x</div>
              <div className="flex-1">
                <label className="text-[10px] text-white/40 block mb-1">高度 (px)</label>
                <input 
                  type="number" 
                  value={customRes.height} 
                  onChange={(e) => setCustomRes(prev => ({ ...prev, height: parseInt(e.target.value) || 0 }))}
                  className="w-full bg-white/10 border border-white/10 rounded-lg p-3 outline-none focus:border-blue-500"
                />
              </div>
            </div>
            <button 
              onClick={() => {
                setState(prev => ({ 
                  ...prev, 
                  activeResolution: { width: customRes.width, height: customRes.height, label: '自定义' } 
                }));
                setShowSettings(false);
              }}
              className="w-full bg-blue-600 py-4 rounded-xl font-bold active:bg-blue-700 transition-colors"
            >
              应用自定义分辨率
            </button>
          </section>

          <section className="pt-8 border-t border-white/10">
            <h3 className="text-yellow-400 uppercase text-xs font-bold mb-4 tracking-widest">GitHub 同步故障排除</h3>
            <div className="bg-white/5 p-4 rounded-xl mb-4">
               <p className="text-xs text-white/70 mb-3 leading-relaxed">
                1. 在 GitHub 设置中查看 <b>"Authorized GitHub Apps"</b> (中间选项卡) 而非 OAuth Apps。<br/>
                2. 检查浏览器地址栏右侧是否拦截了<b>弹出窗口</b>。<br/>
                3. 如果按钮仍无效，请点击下方按钮手动备份。
              </p>
              <button 
                onClick={exportBackup}
                className="w-full flex items-center justify-center gap-3 bg-white/10 border border-white/10 text-white py-3 rounded-lg font-medium active:bg-white/20 transition-colors text-sm"
              >
                <i className="fas fa-life-ring"></i>
                获取手动部署指引
              </button>
            </div>
          </section>
        </div>
      )}

      {/* Gallery Modal */}
      {showGallery && (
        <div className="absolute inset-0 z-50 bg-black p-4 overflow-y-auto">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold">本地相册 (最近 10 张)</h2>
            <button onClick={() => setShowGallery(false)} className="text-2xl p-2">&times;</button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {state.capturedPhotos.map((photo, i) => (
              <div key={i} className="aspect-square bg-gray-900 rounded-lg overflow-hidden group relative">
                <img src={photo} className="w-full h-full object-cover" alt={`captured-${i}`} />
                <a 
                  href={photo} 
                  download={`photo_${i}.jpg`}
                  className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-active:opacity-100 transition-opacity"
                >
                  <i className="fas fa-download text-white text-2xl"></i>
                </a>
              </div>
            ))}
            {state.capturedPhotos.length === 0 && (
              <div className="col-span-2 text-center py-20 text-white/30">
                还没有拍摄任何照片
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default App;

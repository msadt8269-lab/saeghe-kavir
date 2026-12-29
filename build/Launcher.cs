using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Threading;
using System.Windows.Forms;
using Microsoft.Win32;

[assembly: AssemblyTitle("Saeghe Kavir")]
[assembly: AssemblyProduct("Saeghe Kavir")]
[assembly: AssemblyVersion("1.1.0.0")]

// The game runs in this program's own window. Windows' built-in WebView2
// component draws it; no browser is opened. The COM interfaces are declared by
// hand so the exe needs no extra DLL. Only the members up to the last one used
// are listed, in vtable order; unused slots are named _.
[ComImport, Guid("b96d755e-0319-4e92-a296-23436f46a1fc"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IEnv { void CreateController(IntPtr hwnd, IControllerDone done); }

[ComImport, Guid("4d00c0d1-9434-4eb6-8078-8697a560334f"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IController
{
    void _1(); void PutIsVisible(int v); void _3(); void PutBounds(RECT r);
    void _5(); void _6(); void _7(); void _8(); void _9();
    void MoveFocus(int reason);
    void _11(); void _12(); void _13(); void _14(); void _15(); void _16();
    void AddAccelerator(IAccelerator h, out long token);
    void _18(); void _19(); void _20();
    void NotifyMoved(); void Close();
    void GetWebView(out IWebView w);
}

[ComImport, Guid("76eceacb-0462-4d94-ac83-423a6793775e"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IWebView
{
    void GetSettings(out ISettings s); void _2();
    void Navigate([MarshalAs(UnmanagedType.LPWStr)] string url); void _4();
    void _5(); void _6(); void _7(); void _8(); void _9(); void _10(); void _11(); void _12();   // NavigationStarting .. HistoryChanged
    void _13(); void _14(); void _15(); void _16(); void _17(); void _18(); void _19(); void _20(); // NavigationCompleted .. ScriptDialogOpening
    void _21(); void _22();                                                                       // PermissionRequested
    void AddProcessFailed(IEvent h, out long token); void _24();
    void _25(); void _26(); void _27(); void _28(); void _29(); void _30(); void _31();           // scripts, capture, reload, post
    void _32(); void _33(); void _34(); void _35(); void _36(); void _37(); void _38(); void _39(); // message .. GoForward
    void _40(); void _41(); void _42(); void _43(); void _44(); void _45(); void _46(); void _47(); void _48(); void _49(); // devtools, stop, new window, title, host object
    void AddFullScreenChanged(IFullScreen h, out long token); void _51();
    void GetFullScreen(out int on);
}

[ComImport, Guid("e562e4f0-d7fa-43ac-8d71-c05150499f00"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface ISettings
{
    void _1(); void _2(); void _3(); void _4(); void _5(); void _6(); void _7(); void PutStatusBar(int v);
    void _9(); void PutDevTools(int v); void _11(); void PutContextMenus(int v); void _13(); void _14(); void _15(); void PutZoom(int v);
}

[ComImport, Guid("9f760f8a-fb79-42be-9990-7b56900fa9c7"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IAcceleratorArgs { void GetKind(out int kind); void GetKey(out uint key); void _3(); void _4(); void PutHandled(int v); }

[ComImport, Guid("4e8a3389-c9d8-4bd2-b6b5-124fee6cc14d"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IEnvDone { [PreserveSig] int Invoke(int hr, IEnv env); }
[ComImport, Guid("6c4819f3-c9b7-4260-8127-c9f5bde7f68c"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IControllerDone { [PreserveSig] int Invoke(int hr, IController c); }
[ComImport, Guid("b29c7e28-fa79-41a8-8e44-65811c76dcb2"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IAccelerator { [PreserveSig] int Invoke(IController c, IAcceleratorArgs a); }
[ComImport, Guid("e45d98b1-afef-45be-8baf-6c7728867f73"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IFullScreen { [PreserveSig] int Invoke(IntPtr w, IntPtr args); }
[ComImport, Guid("79e0aea4-990b-42d9-aa1d-0fcc2e5bc7f1"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IEvent { [PreserveSig] int Invoke(IntPtr w, IntPtr args); }

[ComImport, Guid("2fde08a8-1e9a-4766-8c05-95a9ceb9d1c5"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IOptions
{
    [PreserveSig] int GetArgs(out IntPtr v); [PreserveSig] int PutArgs(IntPtr v);
    [PreserveSig] int GetLanguage(out IntPtr v); [PreserveSig] int PutLanguage(IntPtr v);
    [PreserveSig] int GetTarget(out IntPtr v); [PreserveSig] int PutTarget(IntPtr v);
    [PreserveSig] int GetSso(out int v); [PreserveSig] int PutSso(int v);
}

[StructLayout(LayoutKind.Sequential)] struct RECT { public int L, T, R, B; }

[ClassInterface(ClassInterfaceType.None)]
class Options : IOptions
{
    public string Args = "";
    static int Str(string s, out IntPtr v) { v = Marshal.StringToCoTaskMemUni(s); return 0; }
    public int GetArgs(out IntPtr v) { return Str(Args, out v); } public int PutArgs(IntPtr v) { return 0; }
    public int GetLanguage(out IntPtr v) { return Str("fa", out v); } public int PutLanguage(IntPtr v) { return 0; }
    public int GetTarget(out IntPtr v) { return Str("100.0.1185.36", out v); } public int PutTarget(IntPtr v) { return 0; }
    public int GetSso(out int v) { v = 0; return 0; } public int PutSso(int v) { return 0; }
}

[ClassInterface(ClassInterfaceType.None)]
class GameWindow : Form, IEnvDone, IControllerDone, IAccelerator, IFullScreen, IEvent
{
    IController ctl; IWebView web; IEnv env; bool full; readonly string page, data; Options opt; System.Windows.Forms.Timer late;
    public bool Failed;

    [UnmanagedFunctionPointer(CallingConvention.StdCall)]
    delegate int CreateEnv([MarshalAs(UnmanagedType.I1)] bool checkRunning, int kind, [MarshalAs(UnmanagedType.LPWStr)] string data, [MarshalAs(UnmanagedType.IUnknown)] object options, IEnvDone done);
    [DllImport("kernel32", CharSet = CharSet.Unicode, SetLastError = true)] static extern IntPtr LoadLibraryEx(string f, IntPtr r, uint flags);
    [DllImport("kernel32", CharSet = CharSet.Ansi)] static extern IntPtr GetProcAddress(IntPtr m, string n);

    public GameWindow(string page, string data)
    {
        this.page = page; this.data = data; Text = "صاعقهٔ کویر"; BackColor = Color.FromArgb(11, 16, 24);
        Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath); StartPosition = FormStartPosition.CenterScreen;
        ClientSize = new Size(1280, 720); MinimumSize = new Size(800, 500); WindowState = FormWindowState.Maximized;
        late = new System.Windows.Forms.Timer { Interval = 20000 }; late.Tick += delegate { late.Stop(); if (ctl == null) Fail(); };
    }

    static string Runtime()
    {
        const string key = @"Microsoft\EdgeUpdate\ClientState\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}";
        string arch = IntPtr.Size == 8 ? "x64" : "x86";
        foreach (RegistryKey root in new[] { Registry.LocalMachine, Registry.CurrentUser })
            foreach (string soft in new[] { @"SOFTWARE\WOW6432Node\", @"SOFTWARE\" })
                using (RegistryKey k = root.OpenSubKey(soft + key))
                {
                    string dir = k == null ? null : k.GetValue("EBWebView") as string;
                    if (string.IsNullOrEmpty(dir)) continue;
                    string dll = Path.Combine(dir, @"EBWebView\" + arch + @"\EmbeddedBrowserWebView.dll");
                    if (File.Exists(dll)) return dll;
                }
        return null;
    }

    protected override void OnLoad(EventArgs e)
    {
        base.OnLoad(e);
        try
        {
            string dll = Runtime(); if (dll == null) { Fail(); return; }
            IntPtr m = LoadLibraryEx(dll, IntPtr.Zero, 8), f = m == IntPtr.Zero ? IntPtr.Zero : GetProcAddress(m, "CreateWebViewEnvironmentWithOptionsInternal");
            if (f == IntPtr.Zero) { Fail(); return; }
            opt = new Options { Args = "--force_high_performance_gpu --autoplay-policy=no-user-gesture-required" + Environment.GetEnvironmentVariable("SAEGHE_ARGS") };
            late.Start();
            int hr = ((CreateEnv)Marshal.GetDelegateForFunctionPointer(f, typeof(CreateEnv)))(true, 0, data, opt, this);
            if (hr < 0) Fail();
        }
        catch (Exception) { Fail(); }
    }

    void Fail() { if (Failed) return; Failed = true; late.Stop(); BeginInvoke((Action)Close); }

    int IEnvDone.Invoke(int hr, IEnv e)
    {
        if (hr < 0 || e == null) { Fail(); return 0; }
        env = e; try { env.CreateController(Handle, this); } catch (Exception) { Fail(); } return 0;
    }

    int IControllerDone.Invoke(int hr, IController c)
    {
        if (hr < 0 || c == null) { Fail(); return 0; }
        try
        {
            long t; ISettings s; late.Stop(); ctl = c; ctl.GetWebView(out web); web.GetSettings(out s);
            s.PutStatusBar(0); s.PutDevTools(0); s.PutContextMenus(0); s.PutZoom(0);
            ctl.AddAccelerator(this, out t); web.AddFullScreenChanged(this, out t); web.AddProcessFailed(this, out t);
            Fit(); web.Navigate(new Uri(page).AbsoluteUri); ctl.PutIsVisible(1); ctl.MoveFocus(0);
        }
        catch (Exception) { ctl = null; Fail(); }
        return 0;
    }

    // F11 and Alt+F4 while the game has the keyboard
    int IAccelerator.Invoke(IController c, IAcceleratorArgs a)
    {
        int kind; uint key; a.GetKind(out kind); a.GetKey(out key);
        if (key == 0x7A) { a.PutHandled(1); if (kind == 0) BeginInvoke((Action)(() => SetFull(!full))); }
        else if (key == 0x73 && kind == 2) { a.PutHandled(1); BeginInvoke((Action)Close); }
        return 0;
    }

    int IFullScreen.Invoke(IntPtr w, IntPtr args) { int on; web.GetFullScreen(out on); SetFull(on != 0); return 0; }

    int IEvent.Invoke(IntPtr w, IntPtr args) { BeginInvoke((Action)(() => { try { web.Navigate(new Uri(page).AbsoluteUri); } catch (Exception) { Close(); } })); return 0; }

    void SetFull(bool on)
    {
        if (on == full) return; full = on; SuspendLayout();
        if (on) { WindowState = FormWindowState.Normal; FormBorderStyle = FormBorderStyle.None; WindowState = FormWindowState.Maximized; }
        else { WindowState = FormWindowState.Normal; FormBorderStyle = FormBorderStyle.Sizable; WindowState = FormWindowState.Maximized; }
        ResumeLayout(); Fit();
    }

    void Fit() { if (ctl == null || WindowState == FormWindowState.Minimized) return; try { ctl.PutBounds(new RECT { R = ClientSize.Width, B = ClientSize.Height }); } catch (Exception) { } }
    protected override void OnResize(EventArgs e) { base.OnResize(e); if (ctl != null) try { ctl.PutIsVisible(WindowState == FormWindowState.Minimized ? 0 : 1); } catch (Exception) { } Fit(); }
    protected override void OnMove(EventArgs e) { base.OnMove(e); if (ctl != null) try { ctl.NotifyMoved(); } catch (Exception) { } }
    protected override void OnActivated(EventArgs e) { base.OnActivated(e); if (ctl != null) try { ctl.MoveFocus(0); } catch (Exception) { } }
    protected override void OnFormClosed(FormClosedEventArgs e) { late.Stop(); if (ctl != null) try { ctl.Close(); } catch (Exception) { } ctl = null; base.OnFormClosed(e); }
}

static class Launcher
{
    [DllImport("user32")] static extern bool SetProcessDpiAwarenessContext(IntPtr v);
    [DllImport("user32")] static extern bool SetProcessDPIAware();
    [DllImport("user32")] static extern bool SetForegroundWindow(IntPtr h);

    // Only for a computer without WebView2: an app-style browser window
    static void OpenInBrowser(string page, string dir)
    {
        foreach (string exe in new[] { "msedge.exe", "chrome.exe" })
            foreach (RegistryKey root in new[] { Registry.CurrentUser, Registry.LocalMachine })
                using (RegistryKey k = root.OpenSubKey(@"SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\" + exe))
                {
                    string p = k == null ? null : k.GetValue(null) as string;
                    if (p == null || !File.Exists(p = p.Trim('"'))) continue;
                    Process.Start(new ProcessStartInfo(p, "--app=\"" + new Uri(page).AbsoluteUri + "\" --user-data-dir=\"" + Path.Combine(dir, "profile") +
                        "\" --no-first-run --no-default-browser-check --start-maximized") { UseShellExecute = false });
                    return;
                }
        Process.Start(page);
    }

    [STAThread]
    static int Main()
    {
        try
        {
            bool first;
            using (new Mutex(true, "SaegheKavirGame", out first))
            {
                if (!first)
                {
                    foreach (Process p in Process.GetProcessesByName(Process.GetCurrentProcess().ProcessName)) if (p.MainWindowHandle != IntPtr.Zero) SetForegroundWindow(p.MainWindowHandle);
                    return 0;
                }
                try { if (!SetProcessDpiAwarenessContext(new IntPtr(-4))) SetProcessDPIAware(); } catch (EntryPointNotFoundException) { SetProcessDPIAware(); }
                string dir = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "SaegheKavir");
                Directory.CreateDirectory(dir);
                string page = Path.Combine(dir, "game.html");
                using (Stream s = Assembly.GetExecutingAssembly().GetManifestResourceStream("game.html"))
                using (FileStream o = File.Create(page)) s.CopyTo(o);

                Application.EnableVisualStyles();
                GameWindow w = new GameWindow(page, Path.Combine(dir, "window"));
                Application.Run(w);
                if (w.Failed) OpenInBrowser(page, dir);
            }
            return 0;
        }
        catch (Exception e)
        {
            MessageBox.Show(e.Message, "Saeghe Kavir", MessageBoxButtons.OK, MessageBoxIcon.Error);
            return 1;
        }
    }
}

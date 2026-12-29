// TAVISION.exe: gömülü sayfayı yalnızca bu bilgisayara (127.0.0.1) açık küçük bir
// sunucudan verir ve bilgisayardaki Chrome'u, yoksa Edge'i adres çubuksuz bir pencerede açar.
// Pencere kapanınca program da kapanır. Ayarlar ve resim arşivi:
// %LOCALAPPDATA%\TAVISION\profil
// EXE'ye verilen ek parametreler tarayıcıya aktarılır (ör. --window-size=1200,900).
using System;
using System.Diagnostics;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Reflection;
using System.Text;
using System.Threading;
using System.Windows.Forms;

[assembly: AssemblyTitle("TAVISION")]
[assembly: AssemblyProduct("TAVISION SSTV İstasyonu")]
[assembly: AssemblyDescription("SSTV alıcı-verici")]
[assembly: AssemblyVersion("1.0.1.0")]
[assembly: AssemblyFileVersion("1.0.1.0")]

static class Kabuk
{
    // Adres değişirse tarayıcı arşivi ve ayarları göremez; bu yüzden kapı numarası sabittir.
    // Sonrakiler yalnızca ilki başka bir programca kullanılıyorsa denenir.
    static readonly int[] Kapilar = { 19001, 29001, 39001 };
    static byte[] sayfa;

    [STAThread]
    static int Main(string[] args)
    {
        try { return Calis(args); }
        catch (Exception e) { Uyar("Program açılamadı:\n" + e.Message); return 1; }
    }

    static int Calis(string[] args)
    {
        string tarayici = TarayiciBul();
        if (tarayici == null)
        {
            Uyar("Bu program Google Chrome ya da Microsoft Edge ile çalışır, ama ikisi de bulunamadı.");
            return 2;
        }

        string profil = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), @"TAVISION\profil");
        StringBuilder ek = new StringBuilder();
        foreach (string a in args)
        {
            if (a.StartsWith("--user-data-dir=")) profil = Path.GetFullPath(a.Substring(16));
            else ek.Append(" \"").Append(a).Append('"');
        }
        Directory.CreateDirectory(profil);
        string kapiDosyasi = Path.Combine(profil, "kapi.txt");

        bool ilk;
        using (Mutex tek = new Mutex(true, "TAVISION-" + profil.ToLowerInvariant().Replace('\\', '/'), out ilk))
        {
            if (!ilk)
            {
                // Zaten açık: çalışan kopyanın sunucusundan ikinci pencere aç.
                Ac(tarayici, profil, int.Parse(File.ReadAllText(kapiDosyasi)), ek.ToString());
                return 0;
            }
            using (Stream s = Assembly.GetExecutingAssembly().GetManifestResourceStream("sayfa"))
            using (MemoryStream m = new MemoryStream()) { s.CopyTo(m); sayfa = m.ToArray(); }

            int kapi = SunucuBaslat();
            File.WriteAllText(kapiDosyasi, kapi.ToString());
            using (Process p = Ac(tarayici, profil, kapi, ek.ToString())) p.WaitForExit();

            // Tarayıcı işi önceden açık kalmış bir kopyaya devrettiyse o kapanana dek sayfayı vermeyi sürdür.
            // Chrome ve Edge açık oldukları sürece profil klasöründe "lockfile" tutar.
            Thread.Sleep(2000);
            while (File.Exists(Path.Combine(profil, "lockfile"))) Thread.Sleep(1000);
        }
        return 0;
    }

    static string TarayiciBul()
    {
        string[] kokler = {
            Environment.GetEnvironmentVariable("ProgramW6432"),
            Environment.GetEnvironmentVariable("ProgramFiles"),
            Environment.GetEnvironmentVariable("ProgramFiles(x86)"),
            Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData)
        };
        foreach (string alt in new[] { @"Google\Chrome\Application\chrome.exe", @"Microsoft\Edge\Application\msedge.exe" })
            foreach (string kok in kokler)
                if (!string.IsNullOrEmpty(kok) && File.Exists(Path.Combine(kok, alt))) return Path.Combine(kok, alt);
        return null;
    }

    static Process Ac(string tarayici, string profil, int kapi, string ek)
    {
        // Pencere küçültülmüş ya da başka pencerenin altındayken de alım sürsün diye kısma kapatılır.
        string a = "--app=http://127.0.0.1:" + kapi + "/ --user-data-dir=\"" + profil + "\"" +
            " --window-size=1480,1040 --no-first-run --no-default-browser-check --disable-background-mode" +
            " --disable-background-timer-throttling --disable-renderer-backgrounding --disable-backgrounding-occluded-windows" + ek;
        return Process.Start(new ProcessStartInfo(tarayici, a) { UseShellExecute = false });
    }

    static int SunucuBaslat()
    {
        foreach (int k in Kapilar)
        {
            TcpListener d = new TcpListener(IPAddress.Loopback, k);
            d.ExclusiveAddressUse = true;
            try { d.Start(); } catch (SocketException) { continue; }
            Thread t = new Thread(delegate()
            {
                while (true)
                {
                    TcpClient c = d.AcceptTcpClient();
                    ThreadPool.QueueUserWorkItem(delegate { try { Yanitla(c); } catch (Exception) { } finally { c.Close(); } });
                }
            });
            t.IsBackground = true; t.Start();
            return k;
        }
        throw new Exception("Gereken bağlantı noktaları (" + string.Join(", ", Kapilar) + ") başka programlarca kullanılıyor.");
    }

    static void Yanitla(TcpClient c)
    {
        c.ReceiveTimeout = c.SendTimeout = 10000;
        NetworkStream n = c.GetStream();
        StreamReader r = new StreamReader(n, Encoding.ASCII);
        string ilk = r.ReadLine(), s;
        if (ilk == null) return;
        while (!string.IsNullOrEmpty(s = r.ReadLine())) { }
        bool ana = ilk.StartsWith("GET / ");
        byte[] govde = ana ? sayfa : new byte[0];
        byte[] bas = Encoding.ASCII.GetBytes("HTTP/1.1 " + (ana ? "200 OK" : "404 Not Found") +
            "\r\nContent-Type: text/html; charset=utf-8\r\nCache-Control: no-store\r\nX-Content-Type-Options: nosniff\r\nContent-Length: " +
            govde.Length + "\r\nConnection: close\r\n\r\n");
        n.Write(bas, 0, bas.Length); n.Write(govde, 0, govde.Length); n.Flush();
    }

    static void Uyar(string m) { MessageBox.Show(m, "TAVISION", MessageBoxButtons.OK, MessageBoxIcon.Warning); }
}

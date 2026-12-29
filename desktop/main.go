// Hold & Hustle v4.0.0 — Self-contained offline desktop launcher (Windows, macOS, Linux)
package main

import (
	"embed"
	"flag"
	"fmt"
	"io"
	"io/fs"
	"mime"
	"net"
	"net/http"
	"os"
	"os/exec"
	"os/signal"
	"path/filepath"
	"runtime"
	"strings"
	"syscall"
	"time"
)

//go:embed all:assets/game
var embeddedGame embed.FS

func init() {
	_ = mime.AddExtensionType(".mp3", "audio/mpeg")
	_ = mime.AddExtensionType(".js", "application/javascript; charset=utf-8")
	_ = mime.AddExtensionType(".css", "text/css; charset=utf-8")
	_ = mime.AddExtensionType(".webmanifest", "application/manifest+json; charset=utf-8")
	_ = mime.AddExtensionType(".png", "image/png")
	_ = mime.AddExtensionType(".html", "text/html; charset=utf-8")
}

func findAppBrowser() string {
	switch runtime.GOOS {
	case "windows":
		candidates := []string{
			filepath.Join(os.Getenv("ProgramFiles(x86)"), "Microsoft", "Edge", "Application", "msedge.exe"),
			filepath.Join(os.Getenv("ProgramFiles"), "Microsoft", "Edge", "Application", "msedge.exe"),
			filepath.Join(os.Getenv("ProgramFiles"), "Google", "Chrome", "Application", "chrome.exe"),
			filepath.Join(os.Getenv("ProgramFiles(x86)"), "Google", "Chrome", "Application", "chrome.exe"),
			filepath.Join(os.Getenv("LocalAppData"), "Google", "Chrome", "Application", "chrome.exe"),
			filepath.Join(os.Getenv("ProgramFiles"), "BraveSoftware", "Brave-Browser", "Application", "brave.exe"),
		}
		for _, c := range candidates {
			if st, err := os.Stat(c); err == nil && !st.IsDir() {
				return c
			}
		}
	case "darwin":
		candidates := []string{
			"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
			"/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
			"/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
			"/Applications/Chromium.app/Contents/MacOS/Chromium",
		}
		for _, c := range candidates {
			if st, err := os.Stat(c); err == nil && !st.IsDir() {
				return c
			}
		}
	default:
		for _, bin := range []string{"google-chrome", "chromium", "chromium-browser", "microsoft-edge", "brave-browser"} {
			if p, err := exec.LookPath(bin); err == nil {
				return p
			}
		}
	}
	return ""
}

func openDefaultBrowser(url string) {
	var cmd *exec.Cmd
	switch runtime.GOOS {
	case "windows":
		cmd = exec.Command("rundll32", "url.dll,FileProtocolHandler", url)
	case "darwin":
		cmd = exec.Command("open", url)
	default:
		cmd = exec.Command("xdg-open", url)
	}
	_ = cmd.Start()
}

func runSmokeTest(baseURL string) error {
	client := &http.Client{Timeout: 5 * time.Second}
	checks := []struct {
		path string
		want string
	}{
		{"/", "text/html"},
		{"/data.js", "javascript"},
		{"/voice/end_start.mp3", "audio/mpeg"},
		{"/manifest.webmanifest", "manifest"},
		{"/icons/icon-192.png", "image/png"},
	}
	for _, ch := range checks {
		resp, err := client.Get(baseURL + ch.path)
		if err != nil {
			return fmt.Errorf("GET %s failed: %w", ch.path, err)
		}
		body, _ := io.ReadAll(resp.Body)
		resp.Body.Close()
		ct := strings.ToLower(resp.Header.Get("Content-Type"))
		if resp.StatusCode != 200 || !strings.Contains(ct, ch.want) || len(body) == 0 {
			return fmt.Errorf("GET %s unexpected: status=%d ct=%q len=%d", ch.path, resp.StatusCode, ct, len(body))
		}
		fmt.Printf("OK %s (%d bytes, %s)\n", ch.path, len(body), ct)
	}
	return nil
}

func main() {
	smoke := flag.Bool("smoke-test", false, "verify embedded server assets and exit")
	flag.Parse()

	sub, err := fs.Sub(embeddedGame, "assets/game")
	if err != nil {
		fmt.Fprintf(os.Stderr, "asset error: %v\n", err)
		os.Exit(1)
	}

	mux := http.NewServeMux()
	fileServer := http.FileServer(http.FS(sub))
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		ext := strings.ToLower(filepath.Ext(r.URL.Path))
		switch ext {
		case ".mp3":
			w.Header().Set("Content-Type", "audio/mpeg")
		case ".js":
			w.Header().Set("Content-Type", "application/javascript; charset=utf-8")
		case ".css":
			w.Header().Set("Content-Type", "text/css; charset=utf-8")
		case ".webmanifest":
			w.Header().Set("Content-Type", "application/manifest+json; charset=utf-8")
		case ".png":
			w.Header().Set("Content-Type", "image/png")
		case ".html", "":
			w.Header().Set("Content-Type", "text/html; charset=utf-8")
		}
		w.Header().Set("Cache-Control", "no-store")
		fileServer.ServeHTTP(w, r)
	})

	ln, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		fmt.Fprintf(os.Stderr, "listen error: %v\n", err)
		os.Exit(1)
	}
	defer ln.Close()

	srv := &http.Server{Handler: mux}
	go func() {
		_ = srv.Serve(ln)
	}()

	url := "http://" + ln.Addr().String() + "/"
	if *smoke {
		if err := runSmokeTest(strings.TrimSuffix(url, "/")); err != nil {
			fmt.Fprintf(os.Stderr, "SMOKE FAILED: %v\n", err)
			os.Exit(1)
		}
		fmt.Println("SMOKE TEST PASSED")
		return
	}

	browser := findAppBrowser()
	if browser != "" {
		cfgDir, _ := os.UserConfigDir()
		profileDir := filepath.Join(cfgDir, "HoldAndHustle", "browser-profile")
		_ = os.MkdirAll(profileDir, 0o755)
		cmd := exec.Command(
			browser,
			"--app="+url,
			"--window-size=440,880",
			"--user-data-dir="+profileDir,
			"--no-first-run",
			"--disable-sync",
			"--autoplay-policy=no-user-gesture-required",
		)
		if err := cmd.Start(); err == nil {
			_ = cmd.Wait()
			return
		}
	}

	// Fallback if no Chromium/Edge/Chrome browser is installed
	fmt.Printf("Hold & Hustle running at %s (press Ctrl+C to quit)\n", url)
	openDefaultBrowser(url)
	sig := make(chan os.Signal, 1)
	signal.Notify(sig, os.Interrupt, syscall.SIGTERM)
	<-sig
}

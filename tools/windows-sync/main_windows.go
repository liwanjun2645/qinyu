package main

import (
	"archive/zip"
	"bytes"
	_ "embed"
	"errors"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"syscall"
	"time"
	"unsafe"
)

//go:embed snapshot.zip
var snapshot []byte

const (
	target = "D:\\晴屿"
	task   = "QingyuCodeSync"
	yes    = 6
	no     = 7
)

var (
	user32   = syscall.NewLazyDLL("user32.dll")
	kernel32 = syscall.NewLazyDLL("kernel32.dll")
)

func message(text string, flags uintptr) uintptr {
	title, _ := syscall.UTF16PtrFromString("晴屿 · 代码同步")
	body, _ := syscall.UTF16PtrFromString(strings.ReplaceAll(text, "\x00", ""))
	r, _, _ := user32.NewProc("MessageBoxW").Call(0, uintptr(unsafe.Pointer(body)), uintptr(unsafe.Pointer(title)), flags|0x10000)
	return r
}
func taskCommand(args ...string) error {
	tool := filepath.Join(os.Getenv("SystemRoot"), "System32", "schtasks.exe")
	return exec.Command(tool, args...).Run()
}
func turnOn(m Mirror) error {
	self, err := os.Executable()
	if err != nil {
		return err
	}
	installed := filepath.Join(m.Data, "QingyuSync.exe")
	if !strings.EqualFold(installed, self) {
		payload, err := os.ReadFile(self)
		if err != nil {
			return err
		}
		tmp, err := os.CreateTemp(m.Data, "setup-*.tmp")
		if err != nil {
			return err
		}
		defer os.Remove(tmp.Name())
		if _, err = tmp.Write(payload); err != nil {
			tmp.Close()
			return err
		}
		if err = tmp.Close(); err != nil {
			return err
		}
		if err = os.Rename(tmp.Name(), installed); err != nil {
			return err
		}
	}
	// No password, elevated account, shell script, or startup registry entry.
	// The task references a fixed local copy, never a file from the downloaded tree.
	return taskCommand("/Create", "/TN", task, "/TR", `"`+installed+`" --sync`, "/SC", "MINUTE", "/MO", "15", "/RL", "LIMITED", "/IT")
}
func report(m Mirror, text string) {
	line := time.Now().Format("2006-01-02 15:04:05") + "\r\n" + text + "\r\n"
	_ = os.WriteFile(filepath.Join(m.Data, "status.txt"), []byte("\xef\xbb\xbf"+line), 0600)
}
func success(st State) string {
	return fmt.Sprintf("已核对 %d 个文件。版本 %s。\n保存位置  %s", len(st.Files), st.SHA[:8], target)
}
func run(m Mirror, scheduled bool) error {
	if scheduled {
		st, err := m.update()
		if err != nil {
			return err
		}
		report(m, success(st))
		return nil
	}
	old, err := m.state()
	if err != nil {
		return err
	}
	enabled := taskCommand("/Query", "/TN", task) == nil
	text := "将 GitHub 上的晴屿源码、素材、测试和网页文件保存到 " + target + "。\n\n仅从 main 分支下载，不上传本机文件。本地有改动时暂停同步，旧版本保存在 " + target + "-历史版本。\n\n"
	if status, err := os.ReadFile(filepath.Join(m.Data, "status.txt")); err == nil {
		text += "上次结果　" + strings.TrimPrefix(string(status), "\ufeff") + "\n"
	}
	if enabled {
		text += "已配置 Windows 任务 " + task + "。\n\n是　立即同步\n否　停用自动同步，保留全部代码\n取消　退出"
	} else {
		text += "是　保存并开启自动同步（登录时每 15 分钟检查）\n否　仅保存一次\n取消　退出\n\n自动同步会在当前用户的 Windows 任务计划程序中创建 " + task + "，再次打开本工具可关闭。"
	}
	answer := message(text, 3|0x20)
	if answer != yes && answer != no {
		return nil
	}
	if enabled && answer == no {
		if message("确认移除 "+task+" 自动同步任务？已保存的文件会全部保留。", 4|0x20) != yes {
			return nil
		}
		if err := taskCommand("/Delete", "/TN", task, "/F"); err != nil {
			return errors.New("未能移除任务，请打开 Windows 任务计划程序检查 " + task)
		}
		report(m, "已停用自动同步。")
		message("已停用自动同步，代码仍保留在 "+target+"。", 0x40)
		return nil
	}
	var st State
	first := old.SHA == ""
	if first {
		r, e := zip.NewReader(bytes.NewReader(snapshot), int64(len(snapshot)))
		if e != nil {
			return e
		}
		st, err = m.apply(snapshot, r.Comment)
	} else {
		st, err = m.update()
	}
	if err != nil {
		return err
	}
	summary := success(st)
	if !enabled && answer == yes {
		if err = turnOn(m); err != nil {
			report(m, summary+"\r\n未开启自动同步。")
			message(summary+"\n\n未能创建定时任务。请检查 Windows 任务计划程序权限，再打开此工具重试。", 0x30)
			return nil
		}
		enabled = true
	}
	if enabled {
		summary += "\n\n已配置自动同步。电脑登录并联网时，每 15 分钟检查一次 GitHub。"
	} else {
		summary += "\n\n本次仅保存代码，未开启定时任务。"
	}
	if first {
		summary += "\n首次复制的是随包版本。再次打开本工具可立即检查更新。"
	}
	report(m, summary)
	message(summary, 0x40)
	_ = exec.Command(filepath.Join(os.Getenv("SystemRoot"), "explorer.exe"), target).Start()
	return nil
}

func main() {
	scheduled := len(os.Args) == 2 && os.Args[1] == "--sync"
	name, _ := syscall.UTF16PtrFromString("Local\\QingyuCodeSync_1")
	h, _, e := kernel32.NewProc("CreateMutexW").Call(0, 0, uintptr(unsafe.Pointer(name)))
	if h == 0 || e == syscall.ERROR_ALREADY_EXISTS {
		if !scheduled {
			message("已有同步任务正在运行，请稍后重试。", 0x30)
		}
		return
	}
	defer syscall.CloseHandle(syscall.Handle(h))
	data, err := os.UserCacheDir()
	if err != nil {
		if !scheduled {
			message("无法访问当前用户的本机文件夹。", 0x30)
		}
		return
	}
	m := Mirror{target, filepath.Join(data, "QingyuCodeSync")}
	if err = os.MkdirAll(m.Data, 0700); err == nil {
		if drive, e := os.Stat("D:\\"); e != nil || !drive.IsDir() {
			err = errors.New("找不到 D 盘，请先确认磁盘已连接。")
		} else {
			err = run(m, scheduled)
		}
	}
	if err != nil {
		text := "未完成同步。\n" + err.Error()
		report(m, text)
		if !scheduled {
			message(text, 0x30)
		}
		os.Exit(1)
	}
}

// Package main implements a one-way, read-only mirror of qinyu's public main branch.
package main

import (
	"archive/zip"
	"bytes"
	"crypto/sha256"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"io/fs"
	"net/http"
	"os"
	"path"
	"path/filepath"
	"regexp"
	"strings"
	"time"
	"unicode/utf8"
)

const (
	apiURL   = "https://api.github.com/repos/liwanjun2645/qinyu/git/ref/heads/main"
	zipBase  = "https://codeload.github.com/liwanjun2645/qinyu/zip/"
	maxZip   = 128 << 20
	maxTotal = 256 << 20
)

var (
	validSHA = regexp.MustCompile("^[0-9a-f]{40}$")
	reserved = regexp.MustCompile("(?i)^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])([.]|$)")
	conflict = errors.New("目录内已有其他内容，或本地文件被修改、增加或删除。已暂停更新，保留原文件。请先把整个文件夹改名备份，再运行同步工具。")
)

type State struct {
	SHA   string
	Files map[string]string
}
type Mirror struct{ Dest, Data string }

func download(url string, limit int64) ([]byte, error) {
	client := http.Client{Timeout: 75 * time.Second, CheckRedirect: func(req *http.Request, via []*http.Request) error { return http.ErrUseLastResponse }}
	req, err := http.NewRequest("GET", url, nil)
	if err != nil {
		return nil, err
	}
	req.Header.Set("User-Agent", "Qingyu-Code-Sync/1.0")
	resp, err := client.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()
	if resp.StatusCode != 200 {
		return nil, fmt.Errorf("GitHub 暂时不可用（HTTP %d）", resp.StatusCode)
	}
	b, err := io.ReadAll(io.LimitReader(resp.Body, limit+1))
	if int64(len(b)) > limit {
		return nil, errors.New("下载超过大小限制")
	}
	return b, err
}

func latest() (string, error) {
	body, err := download(apiURL, 64<<10)
	if err != nil {
		return "", err
	}
	var head struct {
		Ref    string
		Object struct {
			SHA  string
			Type string
		}
	}
	if json.Unmarshal(body, &head) != nil || head.Ref != "refs/heads/main" || head.Object.Type != "commit" || !validSHA.MatchString(head.Object.SHA) {
		return "", errors.New("无法确认 GitHub 的最新版本")
	}
	return head.Object.SHA, nil
}

func safeName(name string) bool {
	if !utf8.ValidString(name) || !fs.ValidPath(name) || name == "." || strings.ContainsAny(name, "\\:\x00*?\"<>|") || !filepath.IsLocal(filepath.FromSlash(name)) {
		return false
	}
	for _, part := range strings.Split(name, "/") {
		if strings.TrimRight(part, " .") != part || reserved.MatchString(part) || strings.EqualFold(part, ".git") || strings.ContainsAny(part, "\r\n\t") {
			return false
		}
	}
	return true
}

// Only regular files underneath the single archive directory are allowed.
// We never use the archive to update or run the installed program.
func unpack(data []byte, sha, dest string) (State, error) {
	bad := errors.New("代码包版本、路径或完整性检查失败")
	r, err := zip.NewReader(bytes.NewReader(data), int64(len(data)))
	if err != nil || len(data) > maxZip || !validSHA.MatchString(sha) || r.Comment != sha || len(r.File) > 20000 {
		return State{}, bad
	}
	prefix := "qinyu-" + sha + "/"
	index := State{sha, map[string]string{}}
	seen := map[string]bool{}
	var total uint64
	for _, f := range r.File {
		if !strings.HasPrefix(f.Name, prefix) {
			return State{}, bad
		}
		name := strings.TrimPrefix(f.Name, prefix)
		if f.FileInfo().IsDir() {
			continue
		}
		if !safeName(name) || !f.Mode().IsRegular() || seen[strings.ToLower(name)] || f.UncompressedSize64 > maxTotal-total {
			return State{}, bad
		}
		seen[strings.ToLower(name)] = true
		total += f.UncompressedSize64
		file := filepath.Join(dest, filepath.FromSlash(name))
		if err = os.MkdirAll(filepath.Dir(file), 0755); err != nil {
			return State{}, err
		}
		in, err := f.Open()
		if err != nil {
			return State{}, err
		}
		out, err := os.OpenFile(file, os.O_WRONLY|os.O_CREATE|os.O_EXCL, 0644)
		if err != nil {
			in.Close()
			return State{}, err
		}
		h := sha256.New()
		n, copyErr := io.Copy(io.MultiWriter(out, h), io.LimitReader(in, int64(f.UncompressedSize64)+1))
		in.Close()
		closeErr := out.Close()
		if copyErr != nil || closeErr != nil || uint64(n) != f.UncompressedSize64 {
			return State{}, bad
		}
		index.Files[name] = fmt.Sprintf("%x", h.Sum(nil))
	}
	for _, required := range []string{"island-src/src/App.vue", "island-src/package.json", "qingyu-demo/index.html"} {
		if index.Files[required] == "" {
			return State{}, bad
		}
	}
	return index, nil
}

func same(root string, want map[string]string) bool {
	dirs := map[string]bool{".": true}
	for file := range want {
		if !safeName(file) {
			return false
		}
		for d := path.Dir(file); d != "."; d = path.Dir(d) {
			if dirs[d] {
				break
			}
			dirs[d] = true
		}
	}
	count := 0
	err := filepath.WalkDir(root, func(p string, d fs.DirEntry, err error) error {
		if err != nil {
			return err
		}
		rel, err := filepath.Rel(root, p)
		if err != nil {
			return err
		}
		name := filepath.ToSlash(rel)
		if d.IsDir() && dirs[name] {
			return nil
		}
		if !d.Type().IsRegular() || want[name] == "" {
			return conflict
		}
		f, err := os.Open(p)
		if err != nil {
			return err
		}
		defer f.Close()
		h := sha256.New()
		if _, err = io.Copy(h, f); err != nil {
			return err
		}
		if fmt.Sprintf("%x", h.Sum(nil)) != want[name] {
			return conflict
		}
		count++
		return nil
	})
	return err == nil && count == len(want)
}

func (m Mirror) state() (State, error) {
	raw, err := os.ReadFile(filepath.Join(m.Data, "state.json"))
	if errors.Is(err, os.ErrNotExist) {
		return State{}, nil
	}
	if err != nil {
		return State{}, err
	}
	var st State
	if err = json.Unmarshal(raw, &st); err != nil || !validSHA.MatchString(st.SHA) || len(st.Files) == 0 {
		return State{}, errors.New("同步记录异常，请保留现有目录并检查版本")
	}
	return st, nil
}
func (m Mirror) record(st State) error {
	b, err := json.Marshal(st)
	if err != nil {
		return err
	}
	temp, err := os.CreateTemp(m.Data, "state-*.tmp")
	if err != nil {
		return err
	}
	defer os.Remove(temp.Name())
	if _, err = temp.Write(b); err != nil {
		temp.Close()
		return err
	}
	if err = temp.Close(); err != nil {
		return err
	}
	return os.Rename(temp.Name(), filepath.Join(m.Data, "state.json"))
}

// Stage on the destination volume. An existing working directory is never
// deleted. An owned snapshot is moved aside only after a full content check.
func (m Mirror) apply(data []byte, sha string) (State, error) {
	previous, err := m.state()
	if err != nil {
		return State{}, err
	}
	parent := filepath.Dir(m.Dest)
	stage, err := os.MkdirTemp(parent, "Qingyu-stage-")
	if err != nil {
		return State{}, err
	}
	defer os.RemoveAll(stage) // newly created staging tree only
	next, err := unpack(data, sha, stage)
	if err != nil {
		return State{}, err
	}
	if !same(stage, next.Files) {
		return State{}, errors.New("写入校验失败")
	}
	backup := ""
	info, err := os.Lstat(m.Dest)
	if err == nil {
		if !info.IsDir() || info.Mode()&os.ModeSymlink != 0 {
			return State{}, conflict
		}
		entries, readErr := os.ReadDir(m.Dest)
		if readErr != nil {
			return State{}, readErr
		}
		if len(entries) == 0 {
			if err = os.Remove(m.Dest); err != nil {
				return State{}, err
			} // empty directory only
		} else if same(m.Dest, next.Files) {
			return next, m.record(next)
		} else {
			if previous.SHA == "" || !same(m.Dest, previous.Files) {
				return State{}, conflict
			}
			history := m.Dest + "-历史版本"
			if err = os.MkdirAll(history, 0755); err != nil {
				return State{}, err
			}
			if d, e := os.Lstat(history); e != nil || !d.IsDir() || d.Mode()&os.ModeSymlink != 0 {
				return State{}, conflict
			}
			backup = filepath.Join(history, time.Now().Format("20060102-150405.000")+"-"+previous.SHA[:8])
			if _, e := os.Lstat(backup); !errors.Is(e, os.ErrNotExist) {
				return State{}, conflict
			}
			if err = os.Rename(m.Dest, backup); err != nil {
				return State{}, err
			}
		}
	} else if !errors.Is(err, os.ErrNotExist) {
		return State{}, err
	}
	if err = os.Rename(stage, m.Dest); err != nil {
		if backup != "" {
			if roll := os.Rename(backup, m.Dest); roll != nil {
				return State{}, fmt.Errorf("同步中断，原文件保存在 %s", backup)
			}
		}
		return State{}, err
	}
	return next, m.record(next)
}

func (m Mirror) update() (State, error) {
	current, err := m.state()
	if err != nil {
		return State{}, err
	}
	haveCopy := false
	if current.SHA != "" {
		if _, e := os.Lstat(m.Dest); e == nil {
			haveCopy = same(m.Dest, current.Files)
			if !haveCopy {
				return State{}, conflict
			}
		} else if !errors.Is(e, os.ErrNotExist) {
			return State{}, e
		}
	}
	sha, err := latest()
	if err != nil {
		return State{}, err
	}
	if current.SHA == sha && haveCopy {
		return current, nil
	}
	data, err := download(zipBase+sha, maxZip)
	if err != nil {
		return State{}, err
	}
	return m.apply(data, sha)
}

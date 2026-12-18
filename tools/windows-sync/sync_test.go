package main

import (
	"archive/zip"
	"bytes"
	"errors"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

const firstSHA = "1111111111111111111111111111111111111111"
const secondSHA = "2222222222222222222222222222222222222222"

func pack(t *testing.T, sha string, more ...string) []byte {
	t.Helper()
	var buf bytes.Buffer
	z := zip.NewWriter(&buf)
	if err := z.SetComment(sha); err != nil {
		t.Fatal(err)
	}
	for _, name := range append([]string{"island-src/src/App.vue", "island-src/package.json", "qingyu-demo/index.html", "tools/同步说明.md"}, more...) {
		f, err := z.Create("qinyu-" + sha + "/" + name)
		if err != nil {
			t.Fatal(err)
		}
		if _, err = f.Write([]byte(sha)); err != nil {
			t.Fatal(err)
		}
	}
	if err := z.Close(); err != nil {
		t.Fatal(err)
	}
	return buf.Bytes()
}
func setup(t *testing.T) Mirror {
	return Mirror{filepath.Join(t.TempDir(), "晴屿"), t.TempDir()}
}
func TestUpgradeAndPreservePrevious(t *testing.T) {
	m := setup(t)
	old, err := m.apply(pack(t, firstSHA, "old.js"), firstSHA)
	if err != nil || !same(m.Dest, old.Files) {
		t.Fatal(err)
	}
	current, err := m.apply(pack(t, secondSHA, "new.js"), secondSHA)
	if err != nil || !same(m.Dest, current.Files) {
		t.Fatal(err)
	}
	dirs, err := os.ReadDir(m.Dest + "-历史版本")
	if err != nil || len(dirs) != 1 || !same(filepath.Join(m.Dest+"-历史版本", dirs[0].Name()), old.Files) {
		t.Fatal("previous version lost", err)
	}
	if _, err = m.apply(pack(t, secondSHA, "new.js"), secondSHA); err != nil {
		t.Fatal(err)
	}
	state, err := m.state()
	if err != nil || state.SHA != secondSHA {
		t.Fatal("bad saved state", err)
	}
}
func TestConflicts(t *testing.T) {
	for _, edit := range []string{"added.txt", "island-src/src/App.vue", "lost", "existing"} {
		t.Run(edit, func(t *testing.T) {
			m := setup(t)
			if edit == "existing" {
				if err := os.Mkdir(m.Dest, 0700); err != nil {
					t.Fatal(err)
				}
			} else if _, err := m.apply(pack(t, firstSHA), firstSHA); err != nil {
				t.Fatal(err)
			}
			name := filepath.Join(m.Dest, edit)
			if edit == "lost" {
				name = filepath.Join(m.Dest, "qingyu-demo", "index.html")
				if err := os.Remove(name); err != nil {
					t.Fatal(err)
				}
			} else if err := os.WriteFile(name, []byte("keep"), 0600); err != nil {
				t.Fatal(err)
			}
			if _, err := m.apply(pack(t, secondSHA), secondSHA); !errors.Is(err, conflict) {
				t.Fatal("expected conflict", err)
			}
			b, err := os.ReadFile(name)
			if edit == "lost" && !errors.Is(err, os.ErrNotExist) || edit != "lost" && string(b) != "keep" {
				t.Fatal("unexpected overwrite")
			}
		})
	}
}
func TestBadDownload(t *testing.T) {
	m := setup(t)
	old, err := m.apply(pack(t, firstSHA), firstSHA)
	if err != nil {
		t.Fatal(err)
	}
	for _, input := range [][]byte{nil, pack(t, firstSHA), pack(t, secondSHA, "../other"), pack(t, secondSHA, "evil:alternate"), pack(t, secondSHA, "CON.txt"), pack(t, secondSHA, "x", "X")} {
		if _, err := m.apply(input, secondSHA); err == nil || !same(m.Dest, old.Files) {
			t.Fatal("unsafe update")
		}
	}
}
func TestRealPackage(t *testing.T) {
	archive := os.Getenv("QINGYU_ARCHIVE")
	if archive == "" {
		t.Skip("optional integration check")
	}
	data, err := os.ReadFile(archive)
	if err != nil {
		t.Fatal(err)
	}
	z, err := zip.NewReader(bytes.NewReader(data), int64(len(data)))
	if err != nil {
		t.Fatal(err)
	}
	m := setup(t)
	st, err := m.apply(data, z.Comment)
	if err != nil {
		t.Fatal(err)
	}
	t.Logf("installed %s (%d files)", st.SHA, len(st.Files))
	if dir := os.Getenv("QINGYU_REFERENCE"); dir != "" && !same(dir, st.Files) {
		t.Fatal("reference mismatch")
	}
	if os.Getenv("QINGYU_ONLINE") == "1" {
		newState, err := m.update()
		if err != nil {
			t.Fatal(err)
		}
		t.Logf("updated %s (%d files)", newState.SHA, len(newState.Files))
		if !same(m.Dest, newState.Files) {
			t.Fatal("live verification failed")
		}
		if required := os.Getenv("QINGYU_HEAD"); required != "" && !strings.EqualFold(newState.SHA, required) {
			t.Fatal("bad head")
		}
	}
}

type offlineTransport struct{}

func (offlineTransport) RoundTrip(*http.Request) (*http.Response, error) {
	return nil, errors.New("simulated offline")
}

func TestOfflineKeepsCopy(t *testing.T) {
	m := setup(t)
	st, err := m.apply(pack(t, firstSHA), firstSHA)
	if err != nil {
		t.Fatal(err)
	}
	original := http.DefaultTransport
	http.DefaultTransport = offlineTransport{}
	defer func() { http.DefaultTransport = original }()
	if _, err = m.update(); err == nil || !same(m.Dest, st.Files) {
		t.Fatal("offline update lost local files")
	}
}

package main

import (
	"context"
	"fmt"
	"runtime"
)

// App struct
type App struct {
	ctx context.Context
}

// NewApp creates a new App application struct
func NewApp() *App {
	return &App{}
}

// startup is called when the app starts. The context is saved
// so we can call the runtime methods
func (a *App) startup(ctx context.Context) {
	a.ctx = ctx
}

// Greet returns a greeting for the given name
func (a *App) Greet(name string) string {
	return fmt.Sprintf("Hello %s, It's show time!", name)
}

type AppInfo struct {
	AppName      string `json:"appName"`
	GoVersion    string `json:"goVersion"`
	NumGoroutine int    `json:"numGoroutine"`
	WailsRuntime string `json:"wailsRuntime"`
}

// GetAppInfo gives basic runtime info for diagnostics/debugging.
// (frontend independent demo 不依赖它，但保留以便后续联动 UI。)
func (a *App) GetAppInfo() AppInfo {
	return AppInfo{
		AppName:      "iclaw",
		GoVersion:    runtime.Version(),
		NumGoroutine: runtime.NumGoroutine(),
		WailsRuntime: "wails v2",
	}
}

// Health is a lightweight endpoint to verify the Go binding works.
func (a *App) Health() string {
	return "ok"
}

package pipeline

import (
	"context"
	"fmt"
	"time"

	"github.com/chromedp/chromedp"
)

const (
	captureTimeout = 30 * time.Second
	settleDelay    = 10 * time.Second // let hero animations playout
)

type Screenshots struct {
	Desktop []byte
	Mobile  []byte
}

func NewBrowser(ctx context.Context) (context.Context, func(), error) {
	opts := append(chromedp.DefaultExecAllocatorOptions[:],
		chromedp.Flag("disable-dev-shm-usage", true),
	)

	allocCtx, cancelAlloc := chromedp.NewExecAllocator(ctx, opts...)
	browserCtx, cancelBrowser := chromedp.NewContext(allocCtx)

	if err := chromedp.Do(browserCtx, chromedp.Navigate("about:blank")); err != nil {
		cancelBrowser()
		cancelAlloc()
		return nil, nil, fmt.Errorf("starting chrome: %w", err)
	}

	return browserCtx, func() { cancelBrowser(); cancelAlloc() }, nil
}

func capture(browserCtx context.Context, url string, emulate chromedp.Action[chromedp.Void]) ([]byte, error) {
	tabCtx, cancelTab := chromedp.NewContext(browserCtx)
	defer cancelTab()

	tabCtx, cancelTimeout := context.WithTimeout(tabCtx, captureTimeout)
	defer cancelTimeout()

	if err := chromedp.Do(tabCtx,
		emulate,
		chromedp.Navigate(url),
		chromedp.Sleep(settleDelay),
	); err != nil {
		return nil, err
	}

	return chromedp.Run(tabCtx, chromedp.CaptureScreenshot())
}

func Capture(browserCtx context.Context, url string) (Screenshots, error) {
	desktop, err := capture(browserCtx, url, chromedp.EmulateViewport(1440, 900))
	if err != nil {
		return Screenshots{}, fmt.Errorf("desktop screenshot: %w", err)
	}

	mobile, err := capture(browserCtx, url, chromedp.EmulateViewport(390, 844,
		chromedp.EmulateMobile, chromedp.EmulateTouch, chromedp.EmulateScale(3)))
	if err != nil {
		return Screenshots{}, fmt.Errorf("mobile screenshot: %w", err)
	}

	return Screenshots{Desktop: desktop, Mobile: mobile}, nil
}

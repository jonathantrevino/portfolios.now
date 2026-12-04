package submit

import (
	"crypto/sha256"
	"crypto/subtle"
	"encoding/hex"
	"errors"
	"net/http"
	"net/netip"
	"strings"
)

var errUntrusted = errors.New("request did not come from the web app")
var errBadIP = errors.New("missing or invalid client IP")

func clientIP(r *http.Request, secret string) (netip.Addr, error) {

	got := r.Header.Get("X-Internal-Secret")

	if got == "" || subtle.ConstantTimeCompare([]byte(got), []byte(secret)) != 1 {
		return netip.Addr{}, errUntrusted
	}

	raw := strings.TrimSpace(r.Header.Get("X-Client-IP"))
	addr, err := netip.ParseAddr(raw)
	if err != nil || !addr.IsValid() || addr.IsUnspecified() {
		return netip.Addr{}, errBadIP
	}
	return addr.Unmap(), nil
}

func hashIP(ip netip.Addr, salt string) string {
	if ip.Is6() {
		// One person usually has a whole /64 of IPv6 addresses, so limit the block, not the address.
		ip = netip.PrefixFrom(ip, 64).Masked().Addr()
	}
	sum := sha256.Sum256([]byte(salt + ip.String()))
	return hex.EncodeToString(sum[:])
}

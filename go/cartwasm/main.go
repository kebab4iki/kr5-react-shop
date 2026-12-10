//go:build js && wasm

package main

import (
	"corekit/go/cart"
	"syscall/js"
)

func calculate(_ js.Value, args []js.Value) any {
	raw := args[0]
	lines := make([]cart.Line, raw.Length())
	for index := range lines {
		item := raw.Index(index)
		lines[index] = cart.Line{
			UnitPrice: int64(item.Get("unitPrice").Float()),
			Quantity:  item.Get("quantity").Int(),
		}
	}
	promo := ""
	if len(args) > 2 {
		promo = args[2].String()
	}
	totals, err := cart.CalculateWithPromo(lines, args[1].String(), promo)
	if err != nil {
		return map[string]any{"error": err.Error()}
	}
	lineTotals := make([]any, len(totals.LineTotals))
	for index, value := range totals.LineTotals {
		lineTotals[index] = float64(value)
	}
	fee, freeFrom := cart.DeliveryOptions()
	return map[string]any{
		"lineTotals": lineTotals, "quantity": totals.Quantity,
		"subtotal": float64(totals.Subtotal), "delivery": float64(totals.Delivery), "total": float64(totals.Total),
		"discount": float64(totals.Discount), "promoError": totals.PromoError,
		"courierFee": float64(fee), "freeDeliveryFrom": float64(freeFrom),
	}
}

func main() {
	js.Global().Set("corekitCalculateCart", js.FuncOf(calculate))
	select {}
}

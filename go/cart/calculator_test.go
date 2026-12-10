package cart

import "testing"

func TestCalculate(t *testing.T) {
	for _, tc := range []struct {
		name        string
		lines       []Line
		method      string
		quantity    int
		subtotal    int64
		deliveryFee int64
	}{
		{"empty", nil, "courier", 0, 0, 0},
		{"pickup", []Line{{UnitPrice: 900_01, Quantity: 2}}, "pickup", 2, 1_800_02, 0},
		{"courier", []Line{{UnitPrice: 5_000_00, Quantity: 2}, {UnitPrice: 4_999_99, Quantity: 1}}, "courier", 3, 14_999_99, 490_00},
		{"free courier", []Line{{UnitPrice: 5_000_00, Quantity: 3}}, "courier", 3, 15_000_00, 0},
	} {
		t.Run(tc.name, func(t *testing.T) {
			got, err := Calculate(tc.lines, tc.method)
			if err != nil {
				t.Fatal(err)
			}
			if got.Quantity != tc.quantity || got.Subtotal != tc.subtotal || got.Delivery != tc.deliveryFee || got.Total != tc.subtotal+tc.deliveryFee {
				t.Fatalf("unexpected totals: %+v", got)
			}
			for index, line := range tc.lines {
				if got.LineTotals[index] != line.UnitPrice*int64(line.Quantity) {
					t.Fatalf("unexpected result for line %d: %d", index, got.LineTotals[index])
				}
			}
		})
	}
}

func TestInvalidInput(t *testing.T) {
	for _, line := range []Line{{UnitPrice: -1, Quantity: 1}, {UnitPrice: 1, Quantity: 0}, {UnitPrice: 1, Quantity: 100}} {
		if _, err := Calculate([]Line{line}, "pickup"); err == nil {
			t.Errorf("accepted invalid line %+v", line)
		}
	}
	if _, err := Calculate(nil, "unknown"); err == nil {
		t.Error("accepted an unknown delivery method")
	}
}

func TestCalculateWithPromo(t *testing.T) {
	for _, tc := range []struct {
		name        string
		price       int64
		code        string
		discount    int64
		total       int64
		invalidCode bool
	}{
		{"percentage rounds down", 5_000_19, "COREKIT10", 500_01, 4_990_18, false},
		{"SKIDKA10 takes ten percent off products", 5_000_00, " skidka10 ", 500_00, 4_990_00, false},
		{"fixed discount is applied at the minimum", 5_000_00, "WELCOME500", 500_00, 4_990_00, false},
		{"fixed discount requires a minimum", 4_999_99, "WELCOME500", 0, 5_489_99, true},
		{"invalid code leaves amount unchanged", 5_000_00, "INVALID", 0, 5_490_00, true},
		{"free delivery uses subtotal", 15_000_00, "COREKIT10", 1_500_00, 13_500_00, false},
	} {
		t.Run(tc.name, func(t *testing.T) {
			got, err := CalculateWithPromo([]Line{{UnitPrice: tc.price, Quantity: 1}}, "courier", tc.code)
			if err != nil {
				t.Fatal(err)
			}
			if got.Discount != tc.discount || got.Total != tc.total || (got.PromoError != "") != tc.invalidCode {
				t.Fatalf("unexpected result: %+v", got)
			}
		})
	}
}

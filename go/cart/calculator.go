package cart

import (
	"errors"
	"strings"
)

const (
	maxQuantity      = 99
	maxRows          = 1000
	maxUnitPrice     = int64(100_000_000_00)
	courierFee       = int64(490_00)
	freeDeliveryFrom = int64(15_000_00)
)

type Line struct {
	UnitPrice int64 // Копейки
	Quantity  int
}

type Totals struct {
	LineTotals []int64
	Quantity   int
	Subtotal   int64
	Delivery   int64
	Discount   int64
	PromoError string
	Total      int64
}

// Calculate возвращает суммы в целых копейках, включая стоимость доставки.
func Calculate(lines []Line, delivery string) (Totals, error) {
	if delivery != "pickup" && delivery != "courier" {
		return Totals{}, errors.New("неизвестный способ получения")
	}
	if len(lines) > maxRows {
		return Totals{}, errors.New("слишком много позиций")
	}

	totals := Totals{LineTotals: make([]int64, len(lines))}
	for index, line := range lines {
		if line.Quantity < 1 || line.Quantity > maxQuantity || line.UnitPrice < 0 || line.UnitPrice > maxUnitPrice {
			return Totals{}, errors.New("недопустимая цена или количество")
		}
		lineTotal := line.UnitPrice * int64(line.Quantity)
		totals.LineTotals[index] = lineTotal
		totals.Quantity += line.Quantity
		totals.Subtotal += lineTotal
	}
	if delivery == "courier" && len(lines) > 0 && totals.Subtotal < freeDeliveryFrom {
		totals.Delivery = courierFee
	}
	totals.Total = totals.Subtotal + totals.Delivery
	return totals, nil
}

// CalculateWithPromo вычитает скидку на товары из итоговой суммы с доставкой.
func CalculateWithPromo(lines []Line, delivery, code string) (Totals, error) {
	totals, err := Calculate(lines, delivery)
	if err != nil {
		return totals, err
	}

	switch strings.ToUpper(strings.TrimSpace(code)) {
	case "":
	case "COREKIT10", "SKIDKA10":
		totals.Discount = totals.Subtotal / 10
	case "WELCOME500":
		if totals.Subtotal < 5_000_00 {
			totals.PromoError = "WELCOME500 действует при сумме товаров от 5 000 ₽."
		} else {
			totals.Discount = 500_00
		}
	default:
		totals.PromoError = "Промокод не найден."
	}
	totals.Total -= totals.Discount
	return totals, nil
}

// DeliveryOptions отдаёт интерфейсу те же тарифы, которые использует расчёт.
func DeliveryOptions() (fee, freeFrom int64) {
	return courierFee, freeDeliveryFrom
}

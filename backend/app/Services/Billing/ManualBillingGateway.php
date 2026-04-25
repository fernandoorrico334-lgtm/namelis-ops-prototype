<?php

namespace App\Services\Billing;

use App\Models\Invoice;
use App\Models\Order;

class ManualBillingGateway implements BillingGateway
{
    public function issueInvoice(Order $order): Invoice
    {
        $subtotal = $order->estimated_price ?? 0;
        $vat = round($subtotal * 0.23, 2);

        return Invoice::create([
            'order_id' => $order->id,
            'number' => sprintf('INV-%s-%05d', now()->year, Invoice::whereYear('created_at', now()->year)->count() + 1),
            'status' => 'draft',
            'subtotal' => $subtotal,
            'vat_total' => $vat,
            'total' => $subtotal + $vat,
            'external_provider' => 'manual',
        ]);
    }

    public function exportSaft(?string $from = null, ?string $to = null): string
    {
        return 'exports/saft-pending-integration.xml';
    }
}

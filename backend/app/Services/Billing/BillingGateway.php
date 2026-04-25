<?php

namespace App\Services\Billing;

use App\Models\Invoice;
use App\Models\Order;

interface BillingGateway
{
    public function issueInvoice(Order $order): Invoice;

    public function exportSaft(?string $from = null, ?string $to = null): string;
}

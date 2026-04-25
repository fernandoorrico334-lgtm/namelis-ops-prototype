<?php

namespace App\Services\Orders;

use App\Models\Order;

class OrderNumberGenerator
{
    public function next(): string
    {
        $year = now()->year;
        $count = Order::whereYear('created_at', $year)->count() + 1;

        return sprintf('NML-%s-%05d', $year, $count);
    }
}

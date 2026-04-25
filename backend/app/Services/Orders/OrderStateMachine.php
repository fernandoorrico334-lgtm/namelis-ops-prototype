<?php

namespace App\Services\Orders;

use App\Enums\OrderStatus;
use App\Models\Order;
use DomainException;

class OrderStateMachine
{
    private const TRANSITIONS = [
        'draft' => ['awaiting_pickup', 'awaiting_production', 'cancelled'],
        'awaiting_pickup' => ['in_transport', 'cancelled'],
        'in_transport' => ['in_lab'],
        'in_lab' => ['in_production'],
        'awaiting_production' => ['in_production'],
        'in_production' => ['quality_control'],
        'quality_control' => ['awaiting_delivery', 'in_production'],
        'awaiting_delivery' => ['delivered'],
        'delivered' => [],
        'cancelled' => [],
    ];

    public function transition(Order $order, OrderStatus $next): Order
    {
        $current = $order->status->value;
        $allowed = self::TRANSITIONS[$current] ?? [];

        if (! in_array($next->value, $allowed, true)) {
            throw new DomainException("Invalid order transition from {$current} to {$next->value}.");
        }

        $order->forceFill(['status' => $next])->save();

        return $order;
    }
}

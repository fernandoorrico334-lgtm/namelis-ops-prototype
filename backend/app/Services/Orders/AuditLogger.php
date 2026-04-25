<?php

namespace App\Services\Orders;

use App\Models\AuditLog;
use App\Models\Order;
use App\Models\User;
use Illuminate\Http\Request;

class AuditLogger
{
    public function record(Order $order, string $event, ?User $actor = null, array $metadata = [], ?Request $request = null): AuditLog
    {
        return AuditLog::create([
            'order_id' => $order->id,
            'actor_id' => $actor?->id,
            'event' => $event,
            'metadata' => $metadata,
            'ip_address' => $request?->ip(),
            'user_agent' => $request?->userAgent(),
        ]);
    }
}

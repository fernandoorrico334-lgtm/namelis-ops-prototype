<?php

namespace App\Http\Controllers\Api;

use App\Enums\OrderStatus;
use App\Http\Controllers\Controller;
use App\Models\TransportJob;
use App\Services\Orders\AuditLogger;
use App\Services\Orders\OrderStateMachine;
use Illuminate\Http\Request;

class TransportScanController extends Controller
{
    public function jobs(Request $request)
    {
        return TransportJob::query()
            ->with('order.clinic')
            ->whereDate('scheduled_at', today())
            ->orderBy('route_position')
            ->get();
    }

    public function store(Request $request, OrderStateMachine $states, AuditLogger $audit)
    {
        $data = $request->validate([
            'barcode' => ['required', 'string'],
            'action' => ['required', 'in:picked_up,delivered_to_lab,delivered_to_clinic'],
        ]);

        $job = TransportJob::query()
            ->where('barcode_value', $data['barcode'])
            ->with('order')
            ->firstOrFail();

        $next = match ($data['action']) {
            'picked_up' => OrderStatus::InTransport,
            'delivered_to_lab' => OrderStatus::InLab,
            'delivered_to_clinic' => OrderStatus::Delivered,
        };

        $states->transition($job->order, $next);
        $job->forceFill(['status' => 'completed', 'completed_at' => now()])->save();

        $audit->record($job->order, 'transport.scan', $request->user(), $data, $request);

        return response()->json($job->order->fresh());
    }
}

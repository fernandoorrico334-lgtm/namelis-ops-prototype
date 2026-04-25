<?php

namespace App\Http\Controllers\Api;

use App\Enums\OrderStatus;
use App\Http\Controllers\Controller;
use App\Models\ProductionJob;
use App\Services\Orders\AuditLogger;
use App\Services\Orders\OrderStateMachine;
use Illuminate\Http\Request;

class ProductionController extends Controller
{
    public function index(Request $request)
    {
        return ProductionJob::query()
            ->with(['order.clinic', 'order.teeth', 'order.category'])
            ->when($request->filled('status'), fn ($query) => $query->where('status', $request->string('status')))
            ->latest()
            ->paginate(30);
    }

    public function advance(Request $request, ProductionJob $productionJob, OrderStateMachine $states, AuditLogger $audit)
    {
        $next = match ($productionJob->order->status) {
            OrderStatus::InLab, OrderStatus::AwaitingProduction => OrderStatus::InProduction,
            OrderStatus::InProduction => OrderStatus::QualityControl,
            OrderStatus::QualityControl => OrderStatus::AwaitingDelivery,
            OrderStatus::AwaitingDelivery => OrderStatus::Delivered,
            default => OrderStatus::InProduction,
        };

        $states->transition($productionJob->order, $next);
        $productionJob->forceFill(['status' => $next->value])->save();

        $audit->record($productionJob->order, 'production.advanced', $request->user(), [
            'status' => $next->value,
        ], $request);

        return response()->json($productionJob->fresh('order'));
    }
}

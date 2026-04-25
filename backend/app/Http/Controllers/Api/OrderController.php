<?php

namespace App\Http\Controllers\Api;

use App\Enums\OrderStatus;
use App\Enums\PrintMode;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreOrderRequest;
use App\Models\Order;
use App\Models\ProductionJob;
use App\Models\TransportJob;
use App\Services\Orders\AuditLogger;
use App\Services\Orders\OrderNumberGenerator;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        return Order::query()
            ->with(['clinic', 'teeth', 'category'])
            ->when($request->user()->hasRole('dentist'), fn ($query) => $query->where('clinic_id', $request->user()->clinic_id))
            ->when($request->filled('status'), fn ($query) => $query->where('status', $request->string('status')))
            ->latest()
            ->paginate(20);
    }

    public function store(StoreOrderRequest $request, OrderNumberGenerator $numbers, AuditLogger $audit)
    {
        $order = DB::transaction(function () use ($request, $numbers, $audit) {
            $printMode = PrintMode::from($request->validated('print_mode'));
            $initialStatus = $printMode === PrintMode::Physical
                ? OrderStatus::AwaitingPickup
                : OrderStatus::AwaitingProduction;

            $order = Order::create([
                ...$request->safe()->except(['teeth', 'files']),
                'clinic_id' => $request->user()->clinic_id,
                'requested_by' => $request->user()->id,
                'public_number' => $numbers->next(),
                'status' => $initialStatus,
                'print_mode' => $printMode,
            ]);

            foreach ($request->validated('teeth') as $tooth) {
                $order->teeth()->create(['tooth_number' => $tooth, 'role' => 'selected']);
            }

            foreach ($request->file('files', []) as $file) {
                $path = $file->store("orders/{$order->id}");
                $order->files()->create([
                    'uploaded_by' => $request->user()->id,
                    'type' => str_contains($file->getClientOriginalExtension(), 'stl') ? 'stl' : 'image',
                    'disk' => config('filesystems.default'),
                    'path' => $path,
                    'original_name' => $file->getClientOriginalName(),
                    'mime_type' => $file->getMimeType(),
                    'size' => $file->getSize(),
                ]);
            }

            if ($printMode === PrintMode::Physical) {
                TransportJob::create([
                    'order_id' => $order->id,
                    'type' => 'pickup',
                    'status' => 'pending',
                    'barcode_value' => $order->public_number,
                    'scheduled_at' => now()->addDay(),
                ]);
            }

            ProductionJob::create([
                'order_id' => $order->id,
                'status' => 'queued',
            ]);

            $audit->record($order, 'order.created', $request->user(), [
                'teeth' => $request->validated('teeth'),
                'print_mode' => $printMode->value,
            ], $request);

            return $order;
        });

        return response()->json($order->load(['teeth', 'transportJobs']), 201);
    }

    public function show(Order $order)
    {
        return $order->load(['clinic', 'teeth', 'files', 'category', 'messages', 'productionJobs', 'transportJobs']);
    }

    public function timeline(Order $order)
    {
        return $order->auditLogs()->latest()->get();
    }
}

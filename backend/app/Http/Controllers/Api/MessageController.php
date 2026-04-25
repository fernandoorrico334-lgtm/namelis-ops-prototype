<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Services\Orders\AuditLogger;
use Illuminate\Http\Request;

class MessageController extends Controller
{
    public function store(Request $request, Order $order, AuditLogger $audit)
    {
        $data = $request->validate([
            'body' => ['required', 'string', 'max:5000'],
        ]);

        $message = $order->messages()->create([
            'user_id' => $request->user()->id,
            'body' => $data['body'],
            'visible_to_clinic' => ! $request->user()->hasRole('lab_internal'),
        ]);

        $audit->record($order, 'message.created', $request->user(), [], $request);

        return response()->json($message, 201);
    }
}

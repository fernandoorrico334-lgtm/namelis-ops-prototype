<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Services\Documents\TransportDocumentService;
use App\Services\Orders\AuditLogger;
use Illuminate\Http\Request;

class DocumentController extends Controller
{
    public function transportDocument(Request $request, Order $order, TransportDocumentService $documents, AuditLogger $audit)
    {
        $path = $documents->generate($order);

        $audit->record($order, 'document.transport.generated', $request->user(), ['path' => $path], $request);

        return response()->json([
            'path' => $path,
            'download_url' => route('orders.documents.download', [$order, 'transport']),
        ], 201);
    }
}

<?php

namespace App\Services\Documents;

use App\Models\Order;
use Illuminate\Support\Facades\Storage;

class TransportDocumentService
{
    public function __construct(private readonly BarcodeService $barcodes)
    {
    }

    public function generate(Order $order): string
    {
        $barcode = $this->barcodes->pngBase64($order->public_number);

        $html = view('pdf.transport-document', [
            'order' => $order->load(['clinic', 'teeth', 'category']),
            'barcode' => $barcode,
        ])->render();

        $pdf = app('dompdf.wrapper')->loadHTML($html)->setPaper('a4');
        $path = "orders/{$order->id}/transport-document.pdf";

        Storage::put($path, $pdf->output());

        return $path;
    }
}

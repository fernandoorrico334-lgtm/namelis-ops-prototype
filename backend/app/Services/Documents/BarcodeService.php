<?php

namespace App\Services\Documents;

use Picqer\Barcode\BarcodeGeneratorPNG;

class BarcodeService
{
    public function pngBase64(string $value): string
    {
        $generator = new BarcodeGeneratorPNG();
        $binary = $generator->getBarcode($value, $generator::TYPE_CODE_128, 2, 80);

        return 'data:image/png;base64,'.base64_encode($binary);
    }
}

<?php

namespace App\Enums;

enum OrderStatus: string
{
    case Draft = 'draft';
    case AwaitingPickup = 'awaiting_pickup';
    case InTransport = 'in_transport';
    case InLab = 'in_lab';
    case AwaitingProduction = 'awaiting_production';
    case InProduction = 'in_production';
    case QualityControl = 'quality_control';
    case AwaitingDelivery = 'awaiting_delivery';
    case Delivered = 'delivered';
    case Cancelled = 'cancelled';
}

<?php

namespace App\Enums;

enum Role: string
{
    case Admin = 'admin';
    case Lab = 'lab';
    case Dentist = 'dentist';
    case Courier = 'courier';
}

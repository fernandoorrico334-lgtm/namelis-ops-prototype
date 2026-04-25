<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', \App\Models\Order::class) ?? false;
    }

    public function rules(): array
    {
        return [
            'patient_reference' => ['required', 'string', 'max:80'],
            'category_id' => ['required', 'uuid', 'exists:categories,id'],
            'teeth' => ['required', 'array', 'min:1'],
            'teeth.*' => ['integer', 'between:11,48'],
            'shade' => ['nullable', 'string', 'max:20'],
            'mounting_type' => ['required', Rule::in(['unitario', 'solidario', 'ponte'])],
            'finishing_step' => ['required', Rule::in(['direta', 'biscoito', 'metalico'])],
            'print_mode' => ['required', Rule::in(['digital', 'physical'])],
            'clinical_notes' => ['nullable', 'string', 'max:5000'],
            'external_file_url' => ['nullable', 'url'],
            'requested_delivery_date' => ['required', 'date', 'after:today'],
            'files' => ['nullable', 'array', 'max:10'],
            'files.*' => ['file', 'max:51200', 'mimes:jpg,jpeg,png,stl,obj'],
        ];
    }
}

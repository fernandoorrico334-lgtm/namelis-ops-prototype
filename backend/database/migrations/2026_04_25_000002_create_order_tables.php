<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('clinic_id')->constrained()->cascadeOnDelete();
            $table->foreignUuid('requested_by')->constrained('users')->restrictOnDelete();
            $table->foreignUuid('category_id')->constrained()->restrictOnDelete();
            $table->string('public_number')->unique();
            $table->string('patient_reference');
            $table->string('status')->index();
            $table->string('print_mode')->index();
            $table->string('shade')->nullable();
            $table->string('mounting_type');
            $table->string('finishing_step');
            $table->text('clinical_notes')->nullable();
            $table->date('requested_delivery_date');
            $table->decimal('estimated_price', 10, 2)->nullable();
            $table->timestamps();
        });

        Schema::create('order_teeth', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('order_id')->constrained()->cascadeOnDelete();
            $table->unsignedTinyInteger('tooth_number');
            $table->string('role')->default('selected');
            $table->timestamps();
            $table->unique(['order_id', 'tooth_number', 'role']);
        });

        Schema::create('order_files', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('order_id')->constrained()->cascadeOnDelete();
            $table->foreignUuid('uploaded_by')->constrained('users')->restrictOnDelete();
            $table->string('type');
            $table->string('disk');
            $table->string('path');
            $table->string('original_name');
            $table->string('mime_type')->nullable();
            $table->unsignedBigInteger('size')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('order_files');
        Schema::dropIfExists('order_teeth');
        Schema::dropIfExists('orders');
    }
};

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('notifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->onDelete('cascade'); // Nullable for general announcements
            $table->foreignId('admin_id')->nullable()->constrained('users')->onDelete('set null'); // To track which admin sent it
            $table->string('title');
            $table->text('message');
            $table->boolean('is_read')->default(false);
            $table->enum('type', ['general', 'alert', 'deadline', 'document_feedback'])->default('general');
            $table->string('target')->nullable(); // 'landing', 'students', 'student'
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('notifications');
    }
};
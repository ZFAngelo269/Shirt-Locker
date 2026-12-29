<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('wears', function (Blueprint $t) {
            $t->id();
            $t->foreignId('shirt_id')->constrained()->cascadeOnDelete();
            $t->date('wear_date');
            $t->timestamps();
            $t->unique(['shirt_id', 'wear_date']);
        });

        Schema::create('settings', function (Blueprint $t) {
            $t->string('name')->primary();
            $t->string('value');
            $t->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('wears');
        Schema::dropIfExists('settings');
    }
};

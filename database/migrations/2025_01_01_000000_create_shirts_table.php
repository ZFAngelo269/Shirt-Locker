<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('shirts', function (Blueprint $t) {
            $t->id();
            $t->string('image_path');
            $t->string('team');
            $t->string('brand');
            $t->unsignedSmallInteger('season_start');
            $t->unsignedSmallInteger('season_end');
            $t->string('size');
            $t->string('type');
            $t->string('sleeve');
            $t->string('color');
            $t->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('shirts');
    }
};

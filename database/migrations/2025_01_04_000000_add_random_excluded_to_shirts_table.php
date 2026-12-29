<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('shirts', function (Blueprint $t) {
            $t->boolean('random_excluded')->default(false);
        });
    }

    public function down(): void
    {
        Schema::table('shirts', function (Blueprint $t) {
            $t->dropColumn('random_excluded');
        });
    }
};

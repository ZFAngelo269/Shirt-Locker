<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        // Nullable so shirts saved before this change keep working;
        // the form requires all three whenever a shirt is added or edited.
        Schema::table('shirts', function (Blueprint $t) {
            $t->string('competition', 20)->nullable();
            $t->string('tournament', 100)->nullable();
            $t->string('audience', 20)->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('shirts', function (Blueprint $t) {
            $t->dropColumn(['competition', 'tournament', 'audience']);
        });
    }
};

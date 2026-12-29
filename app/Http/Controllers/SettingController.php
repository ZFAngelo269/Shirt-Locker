<?php

namespace App\Http\Controllers;

use App\Models\Setting;
use Illuminate\Http\Request;

class SettingController extends Controller
{
    public function show()
    {
        return ['rewear_days' => (int) Setting::read('rewear_days', 10)];
    }

    public function update(Request $r)
    {
        $d = $r->validate(['rewear_days' => ['required', 'integer', 'between:1,365']]);
        Setting::write('rewear_days', $d['rewear_days']);

        return $this->show();
    }
}

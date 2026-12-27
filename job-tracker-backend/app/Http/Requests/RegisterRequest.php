<?php

namespace App\Http\Requests;

use App\Models\User;
use Closure;
use Illuminate\Foundation\Http\FormRequest;

class RegisterRequest extends FormRequest
{
    /** @return array<string, list<mixed>> */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', $this->unusedEmail(...)],
            'password' => ['required', 'string', 'min:8', 'max:72'],
        ];
    }

    protected function prepareForValidation(): void
    {
        if (is_string($this->input('email'))) {
            $this->merge(['email' => strtolower($this->input('email'))]);
        }
    }

    /** SQLite compares text with case, so the "unique" rule alone would let one address register twice. */
    private function unusedEmail(string $attribute, mixed $value, Closure $fail): void
    {
        if (is_string($value) && User::whereEmailIgnoringCase($value)->exists()) {
            $fail('validation.unique')->translate();
        }
    }
}

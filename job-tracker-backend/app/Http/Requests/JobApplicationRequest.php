<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Shared rules for creating (POST), replacing (PUT) and partly changing (PATCH) an application.
 */
class JobApplicationRequest extends FormRequest
{
    /** @return array<string, list<string>> */
    public function rules(): array
    {
        $rules = [
            'company_name' => ['required', 'string', 'max:255'],
            'position' => ['required', 'string', 'max:255'],
            'status' => ['required', 'string', 'max:50'],
            'date_applied' => ['required', 'date_format:Y-m-d'],
            'notes' => ['nullable', 'string', 'max:10000'],
            'application_link' => ['nullable', 'string', 'url:http,https', 'max:2048'],
        ];

        if ($this->isMethod('POST')) {
            // The server's date is used when a client leaves this out.
            array_unshift($rules['date_applied'], 'sometimes');
        }

        if ($this->isMethod('PATCH')) {
            $rules = array_map(fn (array $rule): array => ['sometimes', ...$rule], $rules);
        }

        return $rules;
    }
}

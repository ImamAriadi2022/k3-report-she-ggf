<?php

namespace App\Http\Requests;

use App\Models\Department;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class DepartmentRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()?->role === 'K3_SUPER';
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $department = $this->route('department');
        $ignoreId = $department instanceof Department ? $department->id : null;

        return [
            'code' => [
                'nullable',
                'string',
                'max:50',
                Rule::unique('departments', 'code')->ignore($ignoreId),
            ],
            'name' => ['required', 'string', 'max:255'],
            'businessUnit' => ['required', 'string', 'max:255'],
            'isActive' => ['sometimes', 'boolean'],
        ];
    }

    /**
     * Normalize text input before validation.
     */
    protected function prepareForValidation(): void
    {
        $this->merge([
            'code' => $this->filled('code')
                ? mb_strtoupper(trim((string) $this->input('code')))
                : null,
            'name' => $this->filled('name')
                ? trim((string) $this->input('name'))
                : $this->input('name'),
            'businessUnit' => $this->filled('businessUnit')
                ? trim((string) $this->input('businessUnit'))
                : $this->input('businessUnit'),
        ]);
    }
}

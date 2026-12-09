<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'username' => $this->username,
            'phone' => $this->phone ?? null,
            'photo' => ! empty($this->photo) ? asset('storage/' . $this->photo) : null,
            'group_id' => $this->group_id,
            'group_id' => $this->whenLoaded('group', fn () => $this->group?->name, $this->group?->name),
            'is_active' => (bool) $this->is_active,
        ];
    }
}

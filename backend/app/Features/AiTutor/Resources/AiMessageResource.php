<?php

namespace App\Features\AiTutor\Resources;

use App\Enums\AiMessageType;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AiMessageResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $isFix = $this->type === AiMessageType::FIX;
        $fix = $isFix ? json_decode((string) $this->answer, true) : null;

        return [
            'id' => $this->id,
            'type' => $this->type,
            'lesson_id' => $this->lesson_id,
            'challenge_id' => $this->challenge_id,
            'hint_level' => $this->hint_level,
            'question' => $this->question,
            'answer' => $isFix ? null : $this->answer,
            'fixed_code' => $fix['fixed_code'] ?? null,
            'changes' => $fix['changes'] ?? null,
            'created_at' => $this->created_at,
        ];
    }
}

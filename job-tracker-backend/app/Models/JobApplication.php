<?php

namespace App\Models;

use App\Enums\ApplicationStage;
use Database\Factories\JobApplicationFactory;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

class JobApplication extends Model
{
    /** @use HasFactory<JobApplicationFactory> */
    use HasFactory;

    // user_id is left out on purpose: the owner comes from the relationship, never from input.
    protected $fillable = [
        'company_name',
        'position',
        'status',
        'notes',
        'date_applied',
        'application_link',
    ];

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** @return Attribute<string, string> */
    protected function status(): Attribute
    {
        return Attribute::make(
            get: fn (string $value) => ApplicationStage::normalize($value),
            set: fn (string $value) => ApplicationStage::normalize($value),
        );
    }

    /**
     * A calendar day with no time or zone. Early versions stored a full timestamp,
     * so reading trims those rows to the same format.
     *
     * @return Attribute<string, mixed>
     */
    protected function dateApplied(): Attribute
    {
        return Attribute::make(
            get: fn (string $value) => substr($value, 0, 10),
            set: fn (mixed $value) => Carbon::parse($value)->toDateString(),
        );
    }
}

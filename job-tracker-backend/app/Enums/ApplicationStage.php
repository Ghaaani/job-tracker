<?php

namespace App\Enums;

/** The four standard board columns. Other stage names are allowed and kept as written. */
enum ApplicationStage: string
{
    case Applied = 'Applied';
    case Interview = 'Interview';
    case Offer = 'Offer';
    case Rejected = 'Rejected';

    /** Return the standard spelling of a known stage, so " applied " and "Applied" are one column. */
    public static function normalize(string $name): string
    {
        $name = trim($name);

        foreach (self::cases() as $stage) {
            if (strcasecmp($stage->value, $name) === 0) {
                return $stage->value;
            }
        }

        return $name;
    }
}

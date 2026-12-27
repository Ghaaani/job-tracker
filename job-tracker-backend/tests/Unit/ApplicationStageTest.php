<?php

namespace Tests\Unit;

use App\Enums\ApplicationStage;
use PHPUnit\Framework\TestCase;

class ApplicationStageTest extends TestCase
{
    public function test_known_stages_get_one_spelling_and_custom_stages_are_kept(): void
    {
        $this->assertSame('Applied', ApplicationStage::normalize(' applied '));
        $this->assertSame('Interview', ApplicationStage::normalize('INTERVIEW'));
        $this->assertSame('Follow up', ApplicationStage::normalize('Follow up'));
    }
}

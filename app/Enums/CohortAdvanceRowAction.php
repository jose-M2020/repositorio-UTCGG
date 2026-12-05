<?php

namespace App\Enums;

enum CohortAdvanceRowAction: string
{
    case AdvanceTerm = 'advance_term';
    case AnchorOnly = 'anchor_only';
    case GraduateStage = 'graduate_stage';
    case NeedsDecision = 'needs_decision';
    case SkipExcluded = 'skip_excluded';
    case SkipAlreadyAnchored = 'skip_already_anchored';
    case SkipNoNextTerm = 'skip_no_next_term';

    public function isSelectable(): bool
    {
        return match ($this) {
            self::AdvanceTerm,
            self::AnchorOnly,
            self::GraduateStage,
            self::NeedsDecision => true,
            default => false,
        };
    }

    public function isSkipped(): bool
    {
        return match ($this) {
            self::SkipExcluded,
            self::SkipAlreadyAnchored,
            self::SkipNoNextTerm => true,
            default => false,
        };
    }
}

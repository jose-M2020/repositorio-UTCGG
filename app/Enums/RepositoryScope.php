<?php

namespace App\Enums;

/** Which projects the panel list shows (REP-R35). */
enum RepositoryScope: string
{
    case Mine = 'mine';
    case Advised = 'advised';
    case Career = 'career';
    case All = 'all';
}

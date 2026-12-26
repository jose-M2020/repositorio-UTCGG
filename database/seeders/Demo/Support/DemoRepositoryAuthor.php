<?php

namespace Database\Seeders\Demo\Support;

/**
 * Who fills the create form: the lead academic user, or the career's teacher
 * (who then stays as the responsible member, REP-R28).
 */
enum DemoRepositoryAuthor: string
{
    case Lead = 'lead';
    case Teacher = 'teacher';
}

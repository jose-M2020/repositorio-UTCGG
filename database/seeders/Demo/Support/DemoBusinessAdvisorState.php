<?php

namespace Database\Seeders\Demo\Support;

enum DemoBusinessAdvisorState: string
{
    case None = 'none';
    case Pending = 'pending';
    case Confirmed = 'confirmed';
    case Expired = 'expired';
}

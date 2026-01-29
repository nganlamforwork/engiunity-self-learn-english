package com.engiunity.modules.user.repositories;

import com.engiunity.modules.user.entities.Profile;
import org.springframework.data.repository.CrudRepository;

public interface ProfileRepository extends CrudRepository<Profile, Long> {
}
